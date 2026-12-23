import type { ComponentChildren } from 'preact';

function Icon({ children }: { children: ComponentChildren }) {
  return (
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

/* The five main buttons */

export function TodayIcon() {
  return (
    <Icon>
      <path d="M2.5 17.5h19M7 21h10" />
      <path d="M6.5 17.5a5.5 5.5 0 0 1 11 0" />
      <path d="M12 4v3.5M4.6 8.1l2.3 2.3M19.4 8.1l-2.3 2.3" />
    </Icon>
  );
}

export function FoodIcon() {
  return (
    <Icon>
      <path d="M3 12h18c0 5-4 9-9 9s-9-4-9-9Z" />
      <path d="M12.5 9 18.5 3M16 9.5l5-4" />
    </Icon>
  );
}

export function ShowIcon() {
  return (
    <Icon>
      <path d="M5 4h14a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2h-7L7.5 21v-3.5H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="M8 9h8M8 13h5" />
    </Icon>
  );
}

export function MoneyIcon() {
  return (
    <Icon>
      <path d="M6.5 4h11M6.5 8.75h11M9 4c3.3 0 5 2.1 5 4.75s-2 4.75-5 4.75H6.5l8 6.5" />
    </Icon>
  );
}

export function HelpIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="m5.6 5.6 3.9 3.9M18.4 5.6l-3.9 3.9M5.6 18.4l3.9-3.9M18.4 18.4l-3.9-3.9" />
    </Icon>
  );
}

/* Ways of travelling */

export function PlaneIcon() {
  return (
    <Icon>
      <path d="M21 3.2c-1-.9-2.6-.7-3.6.3L14 7 5.5 4.5 4 6l7 4-3.5 3.5-3-.5L3 14.5l4 2 2 4 1.5-1.5-.5-3 3.5-3.5 4 7 1.5-1.5L17 10l3.5-3.4c1-1 1.4-2.5.5-3.4Z" />
    </Icon>
  );
}

export function CarIcon() {
  return (
    <Icon>
      <path d="M3 13.5 5 8a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8l2 5.5V18H3v-4.5Z" />
      <path d="M3 13.5h18M6 18v2M18 18v2" />
      <path d="M7 15.8h.01M17 15.8h.01" />
    </Icon>
  );
}

export function TrainIcon() {
  return (
    <Icon>
      <path d="M6.5 3.5h11A1.5 1.5 0 0 1 19 5v10.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a1.5 1.5 0 0 1 1.5-1.5Z" />
      <path d="M5 11h14M12 3.5V11M8.5 14.3h.01M15.5 14.3h.01" />
      <path d="m8 17.5-2 3M16 17.5l2 3" />
    </Icon>
  );
}

export function BusIcon() {
  return (
    <Icon>
      <path d="M5 4h14a1.5 1.5 0 0 1 1.5 1.5v12h-17v-12A1.5 1.5 0 0 1 5 4Z" />
      <path d="M3.5 12h17M9 4v8M15 4v8M6.5 17.5V20M17.5 17.5V20" />
      <path d="M7 14.8h.01M17 14.8h.01" />
    </Icon>
  );
}

export function BoatIcon() {
  return (
    <Icon>
      <path d="M3.5 14h17l-2.3 5H5.8L3.5 14Z" />
      <path d="M7 14V9.5h8l2.5 4.5M10 9.5v-4" />
    </Icon>
  );
}

export function HomeIcon() {
  return (
    <Icon>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M6 9.5V20h12V9.5M10 20v-6h4v6" />
    </Icon>
  );
}

/* Card symbols, so a card can be found without reading it */

export function ToiletIcon() {
  return (
    <Icon>
      <circle cx="7.5" cy="5" r="2" />
      <circle cx="16.5" cy="5" r="2" />
      <path d="M5 21v-6l-1-1 1-5h5l1 5-1 1v6M16.5 9l-3 7h6l-3-7ZM15 16v5M18 16v5" />
    </Icon>
  );
}

export function HotelIcon() {
  return (
    <Icon>
      <path d="M3 19V6M3 15h18v4M21 15v-2.5a3 3 0 0 0-3-3h-7V15" />
      <circle cx="7" cy="11" r="2" />
    </Icon>
  );
}

export function KettleIcon() {
  return (
    <Icon>
      <path d="M6 10h11l1 9.5a1 1 0 0 1-1 1.1H6a1 1 0 0 1-1-1.1L6 10Z" />
      <path d="M17.5 12.5H20a1 1 0 0 1 1 1V16a2 2 0 0 1-2 2h-1" />
      <path d="M8 6c-1-1.2 1-2 0-3.2M12 6c-1-1.2 1-2 0-3.2" />
    </Icon>
  );
}

export function PriceIcon() {
  return (
    <Icon>
      <path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-9 9-9-9Z" />
      <circle cx="8" cy="8" r="1.5" />
    </Icon>
  );
}

/** A bowl with a question mark: what's in this dish? */
export function DishCheckIcon() {
  return (
    <Icon>
      <path d="M3 13h18c0 4.4-4 8-9 8s-9-3.6-9-8Z" />
      <path d="M9.6 5.4A2.5 2.5 0 1 1 13 8c-.6.3-1 .8-1 1.5" />
      <path d="M12 11.4h.01" />
    </Icon>
  );
}

/** An open menu. */
export function MenuIcon() {
  return (
    <Icon>
      <path d="M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5Z" />
      <path d="M12 6.5v14M6.5 9h3M6.5 12.5h3M14.5 9h3M14.5 12.5h3" />
    </Icon>
  );
}

/** A tiffin, for the food the family carries from home. */
export function TiffinIcon() {
  return (
    <Icon>
      <path d="M8.5 6V3.5h7V6" />
      <path d="M5 7.5A1.5 1.5 0 0 1 6.5 6h11A1.5 1.5 0 0 1 19 7.5v11a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5Z" />
      <path d="M5 10.7h14M5 15.3h14" />
    </Icon>
  );
}

/** A cup of steaming water, for the boiling-water card. */
export function HotWaterIcon() {
  return (
    <Icon>
      <path d="M5 10h12v5.5A4.5 4.5 0 0 1 12.5 20h-3A4.5 4.5 0 0 1 5 15.5V10Z" />
      <path d="M17 11.5h1.5a2 2 0 0 1 0 4H17" />
      <path d="M9 7c-1-1.2 1-2 0-3.2M13 7c-1-1.2 1-2 0-3.2" />
    </Icon>
  );
}

export function MicrowaveIcon() {
  return (
    <Icon>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <rect x="5" y="8" width="10" height="8" rx="1" />
      <path d="M18 9h.01M18 12h.01M18 15.5h.01" />
    </Icon>
  );
}

export function ChilliIcon() {
  return (
    <Icon>
      <path d="M15.5 8.5c-1.6-1.6-4.3-1.2-6.2.9C6.4 12.6 5 16.5 4 20.5c4.3-.6 8.6-2.4 11.2-5.6 1.9-2.3 2.1-4.6.3-6.4Z" />
      <path d="M15.5 8.5c.3-1.8 1.5-3.3 3.5-4" />
      <path d="M13.5 7.6c1.2-.4 2.6-.2 3.6.8" />
    </Icon>
  );
}

/** A receipt, for the bill. */
export function BillIcon() {
  return (
    <Icon>
      <path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21V3Z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </Icon>
  );
}

export function LiftIcon() {
  return (
    <Icon>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="m9 9.5 3-3 3 3M9 14.5l3 3 3-3" />
    </Icon>
  );
}

export function CameraIcon() {
  return (
    <Icon>
      <path d="M4 7.5h3L8.5 5h7L17 7.5h3a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.5" />
    </Icon>
  );
}

/** The cross on a pharmacy sign. */
export function PharmacyIcon() {
  return (
    <Icon>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="M12 8v8M8 12h8" />
    </Icon>
  );
}

/** A car with a queasy wave above it. */
export function CarsickIcon() {
  return (
    <Icon>
      <path d="M3 15.5 5 11a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 11l2 4.5V19H3v-3.5Z" />
      <path d="M3 15.5h18M6 19v1.5M18 19v1.5" />
      <path d="M6.5 5.5c1-1 2-1 3 0s2 1 3 0 2-1 3 0 2 1 2.5.5" />
    </Icon>
  );
}

/** A speed dial turned down low. */
export function SlowIcon() {
  return (
    <Icon>
      <path d="M3.5 17.5a8.5 8.5 0 1 1 17 0" />
      <path d="M12 17.5 7.8 13" />
      <path d="M12 17.5h.01M6 9.8l1 1M12 7v1.5M18 9.8l-1 1" />
    </Icon>
  );
}

/** A taxi, with its sign on the roof. */
export function TaxiIcon() {
  return (
    <Icon>
      <path d="M9.5 6.5V4h5v2.5" />
      <path d="M3 14 5 8.5a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8.5l2 5.5v4.5H3V14Z" />
      <path d="M3 14h18M6 18.5V20M18 18.5V20M7 16.3h.01M17 16.3h.01" />
    </Icon>
  );
}

export function SnowflakeIcon() {
  return (
    <Icon>
      <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
      <path d="m9.5 4.5 2.5 2 2.5-2M9.5 19.5l2.5-2 2.5 2" />
    </Icon>
  );
}

export function ShowerIcon() {
  return (
    <Icon>
      <path d="M4 21V7a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v1" />
      <path d="M8.5 8.5h7" />
      <path d="M10 12.5h.01M12 13.5h.01M14 12.5h.01M11 17h.01M13 17h.01M12 20.5h.01" />
    </Icon>
  );
}

/** A shirt, for laundry. */
export function ShirtIcon() {
  return (
    <Icon>
      <path d="M8 3.5 4 6l-1.5 4 3 1.2v9.3h13v-9.3l3-1.2L20 6l-4-2.5c-.5 1.5-2 2.5-4 2.5S8.5 5 8 3.5Z" />
    </Icon>
  );
}

export function PassportIcon() {
  return (
    <Icon>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <circle cx="12" cy="10.5" r="3" />
      <path d="M9 16.5h6" />
    </Icon>
  );
}

/* Help */

export function AmbulanceIcon() {
  return (
    <Icon>
      <path d="M9 3.5h6V9h5.5v6H15v5.5H9V15H3.5V9H9V3.5Z" />
    </Icon>
  );
}

export function ShieldIcon() {
  return (
    <Icon>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6L12 3Z" />
      <path d="m8.8 12 2.2 2.2 4.2-4.4" />
    </Icon>
  );
}

export function FlameIcon() {
  return (
    <Icon>
      <path d="M12 21c-3.9 0-7-2.8-7-6.8 0-3 2-4.8 3.2-6.4.9 1.2 1.5 1.8 2.3 2.2C10.3 7 11 4.5 13 3c.3 2.8 1.6 4.4 3.2 6.1 1.6 1.7 2.8 3.1 2.8 5.1 0 4-3.1 6.8-7 6.8Z" />
    </Icon>
  );
}

export function PhoneIcon() {
  return (
    <Icon>
      <path d="M21 16.5v3a1.8 1.8 0 0 1-2 1.8A17.5 17.5 0 0 1 2.7 5 1.8 1.8 0 0 1 4.5 3h3a1.5 1.5 0 0 1 1.5 1.3c.1 1 .4 1.9.7 2.8a1.5 1.5 0 0 1-.3 1.6L8.1 9.9a14 14 0 0 0 6 6l1.2-1.3a1.5 1.5 0 0 1 1.6-.3c.9.3 1.8.6 2.8.7a1.5 1.5 0 0 1 1.3 1.5Z" />
    </Icon>
  );
}

/** A person with a question mark, for "I'm lost". */
export function LostIcon() {
  return (
    <Icon>
      <circle cx="9" cy="6" r="2.5" />
      <path d="M4 20.5V16a5 5 0 0 1 10 0v4.5" />
      <path d="M16.5 7.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.7-.9 1.3v.4" />
      <path d="M19 15h.01" />
    </Icon>
  );
}

/** A speech bubble, for sending a message on WhatsApp. */
export function ChatIcon() {
  return (
    <Icon>
      <path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5Z" />
    </Icon>
  );
}

/** A thermometer, for a fever. */
export function ThermometerIcon() {
  return (
    <Icon>
      <path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0Z" />
      <path d="M12 9v6.5" />
    </Icon>
  );
}

/** A stomach with a jagged ache across it. */
export function StomachIcon() {
  return (
    <Icon>
      <path d="M9.5 3v4c0 1.4-3.5 2.6-3.5 7a6 6 0 0 0 12 0c0-2.2-1.5-3.6-3.2-3.6-1.4 0-1.8 1.1-3 1.1" />
      <path d="m8.5 15.5 1.5-1.5 1.5 1.5 1.5-1.5 1.5 1.5" />
    </Icon>
  );
}

/** A face being sick, for vomiting. */
export function VomitIcon() {
  return (
    <Icon>
      <circle cx="12" cy="9" r="6" />
      <path d="M9.5 11.5h5M9.5 7h.01M14.5 7h.01" />
      <path d="M12 17.5V19M9.5 19.5v1M14.5 19.5v1" />
    </Icon>
  );
}

/** A heart with a heartbeat, for chest pain. */
export function HeartIcon() {
  return (
    <Icon>
      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" />
      <path d="M7.5 12.5h2l1.5-2.5 2 4.5 1.5-2h2" />
    </Icon>
  );
}

/** Air moving, for trouble breathing. */
export function BreathIcon() {
  return (
    <Icon>
      <path d="M3 8h10a2.5 2.5 0 1 0-2.5-2.5" />
      <path d="M3 12h15a2.5 2.5 0 1 1-2.5 2.5" />
      <path d="M3 16h7" />
    </Icon>
  );
}

/** A spiral, for dizziness. */
export function DizzyIcon() {
  return (
    <Icon>
      <path d="M12 12a1.5 1.5 0 1 1 1.5 1.5 3 3 0 0 1-3-3 4.5 4.5 0 0 1 4.5-4.5 6 6 0 0 1 6 6 7.5 7.5 0 0 1-7.5 7.5A9 9 0 0 1 4.5 10.5" />
    </Icon>
  );
}

/** A head with a cough coming out, for a cold and cough. */
export function CoughIcon() {
  return (
    <Icon>
      <path d="M5 21v-3a6 6 0 0 1 1.5-4V9.5a5 5 0 0 1 9.5-2.2l1 2.4-1.5.8v2.5H14" />
      <path d="M18 14h3M18 11l2.5-1.5M18 17l2.5 1.5" />
    </Icon>
  );
}

/** A sticking plaster, for a fall or an injury. */
export function BandageIcon() {
  return (
    <Icon>
      <path d="m10 20.5-6.5-6.5a2.8 2.8 0 0 1 0-4L10 3.5a2.8 2.8 0 0 1 4 0l6.5 6.5a2.8 2.8 0 0 1 0 4L14 20.5a2.8 2.8 0 0 1-4 0Z" />
      <path d="M10.5 10.5h.01M13.5 13.5h.01M13.5 10.5h.01M10.5 13.5h.01" />
    </Icon>
  );
}

/** A dial with its needle up high, for high blood pressure. */
export function GaugeIcon() {
  return (
    <Icon>
      <path d="M3.5 17a8.5 8.5 0 1 1 17 0" />
      <path d="m12 17 4-5.5M3 20.5h18" />
    </Icon>
  );
}

/** A drop of blood, for diabetes. */
export function DropIcon() {
  return (
    <Icon>
      <path d="M12 3.5s-6 6.6-6 10.8a6 6 0 0 0 12 0c0-4.2-6-10.8-6-10.8Z" />
      <path d="M9.5 14.5A2.5 2.5 0 0 0 12 17" />
    </Icon>
  );
}

/** A person walking, for the "lots of walking?" card. */
export function WalkIcon() {
  return (
    <Icon>
      <circle cx="13" cy="4" r="2" />
      <path d="M12.5 7.5 11 13.5l-2.5 7M11 13.5l3.5 2.5.5 4.5" />
      <path d="M12.3 8.8 16 12M12.3 8.8 8.5 11.5l-.5 3" />
    </Icon>
  );
}

/** A map pin, for opening a place in Google Maps. */
export function MapPinIcon() {
  return (
    <Icon>
      <path d="M12 21.5s-7-6-7-11.5a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5Z" />
      <circle cx="12" cy="10" r="2.6" />
    </Icon>
  );
}

/** A plate under a cover, for the dishes to order. */
export function PlateIcon() {
  return (
    <Icon>
      <path d="M3 17.5h18M4.5 17.5a7.5 7.5 0 0 1 15 0" />
      <path d="M12 7.5V6M10.5 6h3" />
      <path d="M5 21h14" />
    </Icon>
  );
}

/* Things to buy, for the usual prices */

export function BottleIcon() {
  return (
    <Icon>
      <path d="M10 2.5h4M10.5 2.5v3L9 8v12a1.5 1.5 0 0 0 1.5 1.5h3A1.5 1.5 0 0 0 15 20V8l-1.5-2.5v-3" />
      <path d="M9 12.5h6" />
    </Icon>
  );
}

export function CupIcon() {
  return (
    <Icon>
      <path d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-5Z" />
      <path d="M16 11.5h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3" />
    </Icon>
  );
}

/** A green coconut, opened, with a straw. */
export function CoconutIcon() {
  return (
    <Icon>
      <path d="M5.2 11a7 7 0 1 0 13.6 0Z" />
      <path d="M13 11 15.5 3H18" />
    </Icon>
  );
}

/** A long bread roll, like a bánh mì. */
export function BreadIcon() {
  return (
    <Icon>
      <path d="M5.2 18.8c-2.4-2.4-1-7 3.1-11.1s8.7-5.5 11.1-3.1 1 7-3.1 11.1-8.7 5.5-11.1 3.1Z" />
      <path d="M8.5 9.5l2.5 2.5M11.5 6.8 14 9.3M6.2 12.8l2.5 2.5" />
    </Icon>
  );
}

/** A thali seen from above, with three small bowls. */
export function ThaliIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="9" />
      <circle cx="8.6" cy="9.6" r="2" />
      <circle cx="15.4" cy="9.6" r="2" />
      <circle cx="12" cy="15.6" r="2" />
    </Icon>
  );
}

export function FruitIcon() {
  return (
    <Icon>
      <path d="M12 8c-2-1.5-7.5-1.5-7.5 4.5 0 4 2.6 8.5 5 8.5 1 0 1.4-.5 2.5-.5s1.5.5 2.5.5c2.4 0 5-4.5 5-8.5C19.5 6.5 14 6.5 12 8Z" />
      <path d="M12 8V5.5c0-1.5 1.5-3 4-3" />
    </Icon>
  );
}

/** The delete key on the price pad. */
export function DeleteKeyIcon() {
  return (
    <Icon>
      <path d="M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-7Z" />
      <path d="m12 9.5 5 5M17 9.5l-5 5" />
    </Icon>
  );
}

/* The spend log */

export function TicketIcon() {
  return (
    <Icon>
      <path d="M3 8.5V6h18v2.5a2.5 2.5 0 0 0 0 5V18H3v-4.5a2.5 2.5 0 0 0 0-5Z" />
      <path d="M14.5 6v2M14.5 11v2M14.5 16v2" />
    </Icon>
  );
}

export function BagIcon() {
  return (
    <Icon>
      <path d="M5 8h14l-1 12.5H6L5 8Z" />
      <path d="M9 10.5V6.5a3 3 0 0 1 6 0v4" />
    </Icon>
  );
}

export function DotsIcon() {
  return (
    <Icon>
      <circle cx="5.5" cy="12" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="18.5" cy="12" r="1.5" />
    </Icon>
  );
}

/** A banknote, for cash in hand. */
export function CashIcon() {
  return (
    <Icon>
      <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 9.5v5M18 9.5v5" />
    </Icon>
  );
}

/** A card, for paying by card. */
export function CardIcon() {
  return (
    <Icon>
      <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
      <path d="M2.5 10h19M6 15h4" />
    </Icon>
  );
}

export function PlusIcon() {
  return (
    <Icon>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}

/* Small marks */

export function CheckIcon() {
  return (
    <Icon>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  );
}

export function CrossIcon() {
  return (
    <Icon>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  );
}

export function WarningIcon() {
  return (
    <Icon>
      <path d="M12 4 2.5 20h19L12 4Z" />
      <path d="M12 10v5M12 17.5h.01" />
    </Icon>
  );
}

export function QuestionIcon() {
  return (
    <Icon>
      <path d="M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-.9.4-1.5 1.2-1.5 2.2v.6" />
      <path d="M12 18.5h.01" />
    </Icon>
  );
}

/** Round arrow: ask the same card again. */
export function AgainIcon() {
  return (
    <Icon>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
      <path d="M4.5 3.5v4h4" />
    </Icon>
  );
}

/** A clock: an answer that is a time, or a wait. */
export function ClockIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Icon>
  );
}

/** Straight ahead. */
export function AheadIcon() {
  return (
    <Icon>
      <path d="M12 20V4M6 10l6-6 6 6" />
    </Icon>
  );
}

/** Stairs, with an arrow going up. */
export function UpstairsIcon() {
  return (
    <Icon>
      <path d="M9 21h4v-4h4v-4h4" />
      <path d="M6 14V4M2.5 7.5 6 4l3.5 3.5" />
    </Icon>
  );
}

/** Stairs, with an arrow going down. */
export function DownstairsIcon() {
  return (
    <Icon>
      <path d="M9 21h4v-4h4v-4h4" />
      <path d="M6 4v10M2.5 10.5 6 14l3.5-3.5" />
    </Icon>
  );
}

export function BackIcon() {
  return (
    <Icon>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Icon>
  );
}

export function ForwardIcon() {
  return (
    <Icon>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Icon>
  );
}

export function PersonIcon() {
  return (
    <Icon>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </Icon>
  );
}

/* If something goes wrong */

/** A cabin hanging from its cable, for Ba Na Hills and Fansipan. */
export function CableCarIcon() {
  return (
    <Icon>
      <path d="M2.5 6.5 21.5 3" />
      <path d="M12 4.8V9" />
      <rect x="6" y="9" width="12" height="10.5" rx="2" />
      <path d="M6 13.5h12M12 13.5v6" />
    </Icon>
  );
}

/** Water rising, for a flood. */
export function WavesIcon() {
  return (
    <Icon>
      <path d="M2.5 7.5c1.6 0 1.6-1.5 3.2-1.5s1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5" />
      <path d="M2.5 12.5c1.6 0 1.6-1.5 3.2-1.5s1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5" />
      <path d="M2.5 17.5c1.6 0 1.6-1.5 3.2-1.5s1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5" />
    </Icon>
  );
}

/** A road with a barrier across it. */
export function RoadBlockIcon() {
  return (
    <Icon>
      <path d="M6.5 21 9.5 3M17.5 21l-3-18" />
      <rect x="2.5" y="10.5" width="19" height="4.5" rx="1" />
      <path d="M8 10.5 5.5 15M13.5 10.5 11 15M19 10.5 16.5 15" />
    </Icon>
  );
}

/** Two people, for a tour group. */
export function GroupIcon() {
  return (
    <Icon>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.4c2 .8 3.5 2.8 3.5 5.6" />
    </Icon>
  );
}

/* The day's plan */

/** The sun, for the clear-weather plan. */
export function SunIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </Icon>
  );
}

/** A cloud with rain, for the rain or fog plan. */
export function RainIcon() {
  return (
    <Icon>
      <path d="M7 15.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.4A3.3 3.3 0 0 1 17 15.5Z" />
      <path d="m8.5 18.5-1 2M12.5 18.5l-1 2M16.5 18.5l-1 2" />
    </Icon>
  );
}
