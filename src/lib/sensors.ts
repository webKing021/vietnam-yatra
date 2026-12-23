import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { courseBetween, headingFrom, steadied, type CompassReading, type Fix } from './walk';

/*
 * The phone's GPS and compass, for the walk-back arrow. Both work with no internet. Nothing
 * read here is sent anywhere or saved: it only turns the arrow on this phone's screen.
 */

/** Why there is no GPS fix, when the phone has said why. */
export type LocationProblem = 'denied' | 'unavailable' | 'unsupported';

export interface WalkSensors {
  /** False until the sensors are running. On some phones that takes a tap first. */
  started: boolean;
  /**
   * True when the phone must be asked with a tap: the first time, and always on an iPhone.
   * Nothing until the phone has said, so the Start button never flashes up and away.
   */
  needsTap: boolean | undefined;
  start: () => void;
  fix: Fix | undefined;
  /** From the compass, steadied. Nothing on a phone without one. */
  heading: number | undefined;
  /** From the last few steps walked. */
  course: number | undefined;
  problem: LocationProblem | undefined;
  /** A phone turned on its side, where the compass reading would be a quarter turn out. */
  sideways: boolean;
}

/** Only a real phone, held sideways. A computer's wide window doesn't count. */
const SIDEWAYS = '(orientation: landscape) and (pointer: coarse)';

/** iPhones only hand out compass readings after asking, and only from a tap. */
interface AskingCompass {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

function compassAsker(): AskingCompass['requestPermission'] {
  if (typeof DeviceOrientationEvent === 'undefined') return undefined;
  const asker = (DeviceOrientationEvent as unknown as AskingCompass).requestPermission;
  return typeof asker === 'function' ? asker.bind(DeviceOrientationEvent) : undefined;
}

/** Often enough to look smooth, seldom enough not to redraw the screen sixty times a second. */
const HEADING_EVERY_MS = 120;

export function useWalkSensors(): WalkSensors {
  const [started, setStarted] = useState(false);
  const [needsTap, setNeedsTap] = useState<boolean | undefined>(undefined);
  const [fix, setFix] = useState<Fix | undefined>(undefined);
  const [heading, setHeading] = useState<number | undefined>(undefined);
  const [course, setCourse] = useState<number | undefined>(undefined);
  const [problem, setProblem] = useState<LocationProblem | undefined>(undefined);
  const [sideways, setSideways] = useState(() => window.matchMedia(SIDEWAYS).matches);

  const stops = useRef<(() => void)[]>([]);
  const running = useRef(false);

  const listen = useCallback(() => {
    if (running.current) return;
    running.current = true;
    setStarted(true);

    if (!('geolocation' in navigator)) {
      setProblem('unsupported');
    } else {
      // Where the last direction of walking was measured from.
      let anchor: Fix | undefined;
      const watch = navigator.geolocation.watchPosition(
        (position) => {
          const next: Fix = {
            spot: { lat: position.coords.latitude, lng: position.coords.longitude },
            accuracyMetres: position.coords.accuracy,
          };
          setProblem(undefined);
          setFix(next);
          if (anchor === undefined) {
            anchor = next;
            return;
          }
          const walked = courseBetween(anchor, next);
          if (walked !== undefined) {
            setCourse(walked);
            anchor = next;
          }
        },
        (error) => setProblem(error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable'),
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 30_000 },
      );
      stops.current.push(() => navigator.geolocation.clearWatch(watch));
    }

    let last: number | undefined;
    let shownAt = 0;
    const onCompass = (event: Event) => {
      const next = headingFrom(event as unknown as CompassReading);
      if (next === undefined) return;
      last = steadied(last, next);
      const at = Date.now();
      if (at - shownAt < HEADING_EVERY_MS) return;
      shownAt = at;
      setHeading(last);
    };
    // Android phones send readings measured from north under the first name, iPhones under
    // the second. A reading that isn't from north is left out by headingFrom.
    for (const name of ['deviceorientationabsolute', 'deviceorientation']) {
      window.addEventListener(name, onCompass);
      stops.current.push(() => window.removeEventListener(name, onCompass));
    }
  }, []);

  /** From a tap, so the phone is allowed to ask its questions. */
  const start = useCallback(() => {
    const ask = compassAsker();
    if (ask === undefined) {
      listen();
      return;
    }
    // Refused or not, the GPS half still works, with the direction taken from walking.
    void ask()
      .catch(() => 'denied')
      .then(listen);
  }, [listen]);

  useEffect(() => {
    let gone = false;
    // A phone that has already said yes, and needs no tap for its compass, starts by itself.
    const check = async () => {
      let allowed = false;
      if (compassAsker() === undefined && 'permissions' in navigator) {
        try {
          const status = await navigator.permissions.query({ name: 'geolocation' });
          allowed = status.state === 'granted';
        } catch {
          // The phone won't say. The Start button asks instead.
        }
      }
      if (gone) return;
      setNeedsTap(!allowed);
      if (allowed) listen();
    };
    void check();

    const turned = window.matchMedia(SIDEWAYS);
    const onTurn = () => setSideways(turned.matches);
    turned.addEventListener('change', onTurn);

    return () => {
      gone = true;
      turned.removeEventListener('change', onTurn);
      for (const stop of stops.current) stop();
      stops.current = [];
      running.current = false;
    };
  }, [listen]);

  return { started, needsTap, start, fix, heading, course, problem, sideways };
}
