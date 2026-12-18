import { useId } from 'react'

// An independent vector scene keeps the page usable without a graphics context.
function Oak({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#825139" d="M-16 0 -9 -95 -58 -154 -45 -157 -8 -118 1 -189 12 -188 10 -113 54 -152 63 -150 11 -87 16 0Z" />
      <path fill="#317449" d="M-95 -155C-122 -192 -96 -231 -63 -236C-56 -302 66 -300 77 -224C137 -206 133 -132 78 -113C31 -88 12 -110 -6 -127C-35 -85 -111 -103 -95 -155Z" />
      <circle cx="-41" cy="-176" r="63" fill="#539c49" />
      <circle cx="51" cy="-186" r="66" fill="#418f47" />
      <circle cx="3" cy="-224" r="66" fill="#75b945" />
      <path fill="#99c84b" d="M-51 -253C-18 -312 63 -280 64 -239C37 -245 23 -217 -6 -225C-19 -240 -33 -248 -51 -253Z" />
    </g>
  )
}

function FarmCow() {
  return (
    <g>
      <ellipse cx="490" cy="758" rx="277" ry="30" fill="#4c882f" opacity=".45" />
      <path d="M657 553Q727 542 739 637L751 671" stroke="#f9efe0" strokeWidth="12" fill="none" />
      <path d="M751 652Q783 673 765 711Q735 698 751 652" fill="#2d2d32" />
      {[363, 568, 413, 650].map((x,i) => (
        <g key={x} transform={`translate(${x} ${i < 2 ? -11 : 0})`}>
          <path d="M-25 591 22 591Q23 630 11 683L9 748H-17L-16 679Q-34 622 -25 591Z" fill={i < 2 ? '#c6c1ac' : '#fff8e9'} />
          <path d="M-16 733H10Q21 761 15 761H-22Q-37 756 -16 733" fill="#453735" />
        </g>
      ))}
      <ellipse cx="584" cy="650" rx="51" ry="37" fill="#f6a899" />
      <rect x="558" y="661" width="13" height="39" rx="7" fill="#ea958a" />
      <rect x="588" y="664" width="12" height="39" rx="6" fill="#ea958a" />
      <path fill="#fffbeb" d="M325 557Q341 500 417 500Q461 492 526 507C608 488 710 488 709 582C715 657 669 683 598 671Q509 687 430 674C351 683 288 633 325 557" />
      <path fill="#292b31" d="M353 517Q376 497 417 500L445 498C474 531 410 531 423 563C438 607 378 625 363 582Q343 557 353 517M574 499Q659 481 691 529Q740 602 671 610Q642 616 641 593C641 580 609 569 593 579C560 586 549 532 574 499M483 587C550 577 547 613 528 626C518 639 505 630 495 644C447 671 423 617 483 587" />
      <path d="M336 587Q420 699 619 645Q687 641 708 592Q706 681 617 673Q536 685 418 675Q320 676 336 587" fill="#7b6657" opacity=".12" />
      <path fill="#fff8e9" d="M397 574Q377 530 337 547Q298 565 269 633L328 675 402 622Z" />
      <path d="M347 559Q371 612 395 620" stroke="#af4528" fill="none" strokeWidth="15" />
      <path d="M386 621 371 657 411 650 395 621" fill="#ee9c27" />
      <g transform="translate(281 651) rotate(25)">
        <path fill="#2b2830" d="M-42 -40Q-129 -76 -99 -28Q-75 -2 -42 -19M42 -40Q128 -73 99 -27Q76 -5 42 -19" />
        <path fill="#eb9989" d="M-50 -37Q-110 -58 -90 -34Q-70 -13 -50 -26M49 -37Q107 -57 91 -35Q75 -13 49 -26" />
        <path fill="#efca85" d="M-22 -52Q-68 -41 -58 -96Q-43 -72 -22 -69M21 -50Q70 -41 58 -94Q37 -70 24 -67" />
        <ellipse ry="83" rx="69" fill="#fff8e8" />
        <path d="M-64 -28Q-57 -77 -21 -77Q-8 -65 -20 -20C-36 21 -85 12 -64 -28M65 -25Q49 -69 22 -69Q8 -50 24 -21C42 25 80 0 65 -25" fill="#2b2c33" />
        <path d="M-24 -66C-31 -96 10 -102 31 -77L17 -74 26 -60 4 -64Q-2 -52 -24 -66" fill="#fff9e8" />
        {[-37,37].map(x => <g key={x}>
          <ellipse cx={x} cy="-10" rx="12" ry="14" fill="white" />
          <ellipse cx={x} cy="-10" rx="10" ry="12" fill="#27191a" />
          <circle cx={x+3} cy="-15" r="3.5" fill="white" />
        </g>)}
        <ellipse cy="57" rx="53" ry="31" fill="#df8477" />
        <ellipse cy="48" rx="59" ry="32" fill="#ffb4a1" />
        <ellipse cx="-26" cy="44" rx="9" ry="6" fill="#854939" />
        <ellipse cx="26" cy="44" rx="9" ry="6" fill="#854939" />
        <path d="M31 76 76 55M32 76 78 85M33 75 67 68" strokeWidth="5" stroke="#659931" strokeLinecap="round" />
      </g>
    </g>
  )
}

export default function FarmSceneFallback() {
  const id = useId()
  return (
    <div aria-hidden="true" style={{ position:'absolute', inset:0, overflow:'hidden', background:'#b7e4ee' }}>
      <svg viewBox="0 0 960 900" preserveAspectRatio="none" width="100%" height="100%" style={{position:'absolute',inset:0}}>
        <defs>
          <linearGradient id={id+'sky'} x2="0" y2="1">
            <stop stopColor="#a4dcf5" />
            <stop offset=".6" stopColor="#fff7ce" />
          </linearGradient>
          <linearGradient id={id+'field'} x2="0" y2="1">
            <stop stopColor="#a6cb4d" />
            <stop offset="1" stopColor="#639c37" />
          </linearGradient>
        </defs>
        <path d="M0 0H960V900H0Z" fill={`url(#${id}sky)`} />
        <circle cx="803" cy="179" r="93" fill="#fff7cd" opacity=".47" />
        <circle cx="803" cy="179" r="62" fill="#fff9cc" />
        <path fill="#fffdf0" d="M692 227Q696 203 728 206Q747 180 760 205Q817 202 813 227ZM15 335Q23 297 57 308Q81 250 125 284Q166 271 174 307Q215 305 221 335Z" />
        <g stroke="#557972" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M563 274Q576 271 582 284Q585 271 602 268M624 245Q634 243 643 251Q646 241 656 240M530 247Q538 247 543 253Q546 244 554 243" />
        </g>
        <path d="M0 404Q94 327 238 374T527 384Q687 314 756 380Q896 307 960 323V900H0Z" fill="#84b088" />
        <path d="M0 474Q90 415 242 422T536 417T960 390V900H0Z" fill="#598e53" />
        <path d="M0 543Q211 421 446 480Q742 410 960 466V900H0Z" fill="#b2cc51" />
        <path d="M0 505Q307 463 556 536T960 502V900H0Z" fill={`url(#${id}field)`} />
        <path d="M-50 663Q270 563 566 630T985 661" fill="none" stroke="#c5df5c" strokeWidth="84" opacity=".24" />
      </svg>
      <svg viewBox="0 0 960 900" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" style={{position:'absolute',inset:0}}>
        <Oak x={868} y={482} scale={.47} />
        <g transform="translate(585,371)">
          <rect x="155" y="3" width="56" height="121" fill="#d7d2b2" />
          <path d="M149 3Q184 -70 216 3" fill="#755643" />
          <path d="M0 134V28L74 -18 134 38V134Z" fill="#cb5739" />
          <path d="M134 38 205 41V124L134 134Z" fill="#a43a26" />
          <path d="M67 -27 153 -26 223 42 133 45Z" fill="#414d50" />
          <path d="M-8 38 65 -25 141 43" stroke="#fff4d7" strokeWidth="11" fill="none" />
          <rect x="32" y="71" width="66" height="64" fill="#95331d" stroke="#fff6dc" strokeWidth="6" />
          <path d="M32 71 98 135M98 71 32 135" stroke="#fff6dc" strokeWidth="5" />
          <rect x="48" y="19" width="32" height="29" fill="#482c23" stroke="#fff6dc" strokeWidth="6" />
          <path d="M65 19V48M48 33H80" stroke="#fff6dc" strokeWidth="3" />
        </g>
        <Oak x={116} y={536} scale={1.12} />
        <Oak x={232} y={511} scale={.61} />
        <Oak x={900} y={557} scale={.77} />
        <g fill="#b27a40" stroke="#704129" strokeWidth="3">
          <rect x="-3" y="538" width="970" height="14" />
          <rect x="-3" y="580" width="970" height="13" />
          {Array.from({length:9},(_,i)=><rect key={i} x={i*127+28} y={512} width="20" height="119" rx="4" />)}
        </g>
        <FarmCow />
        {Array.from({length:76}, (_,i) => {
          const x = i * 197 % 954
          const y = 654 + i * 173 % 246
          if (x > 175 && x < 800 && y < 789) return null
          return <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0 0 -7 -16 -2 -11 3 -27 5 -7 15 -17 3 0Z" fill={i % 2 ? '#589034' : '#9ec343'} />
            { i % 3 === 0 && <><circle cx="3" cy="-25" r="7" fill="#fff6df" /><circle cx="3" cy="-25" r="3.5" fill="#f8b534" /></> }
          </g>
        })}
      </svg>
    </div>
  )
}
