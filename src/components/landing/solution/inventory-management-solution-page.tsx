"use client";

import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ChevronRight, Check } from "lucide-react";
import { useAuth } from "../../../context/auth-context";
import { apiClient } from "../../../lib/api-client";
import { HomeHeader, HomeFooter } from "../home";
import { HOME_CONTAINER } from "../home/data/home-content";
import { StoreBadgeButtons } from "../home/sections/store-badge-buttons";
import { useHomeGsap } from "../home/motion/use-home-gsap";
import {
  INVENTORY_PILLARS,
  INVENTORY_WHY_CARDS,
  INVENTORY_INTEGRATIONS,
  INVENTORY_USE_CASES,
  INVENTORY_SECURITY,
  INVENTORY_APP_STATS,
  type InventoryPillarCard,
  type InventoryPlan,
  type InventoryIntegrationCard,
  type InventorySecurityCard,
} from "./data/inventory-content";

const BookDemoModal = dynamic(
  () => import("../book-demo-modal").then((m) => m.BookDemoModal),
  { ssr: false }
);

const LoginPopupModal = dynamic(
  () => import("../../auth/login-popup-modal").then((m) => m.LoginPopupModal),
  { ssr: false }
);

function PillarIcon({ icon }: { icon: InventoryPillarCard["icon"] }) {
  switch (icon) {
    case "sales":
      return (
        <svg viewBox="124 1180 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="124" y="1180" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M146.75 1224.33C148.361 1224.33 149.667 1223.03 149.667 1221.42C149.667 1219.81 148.361 1218.5 146.75 1218.5C145.139 1218.5 143.833 1219.81 143.833 1221.42C143.833 1223.03 145.139 1224.33 146.75 1224.33Z" fill="#2563EB" />
          <path d="M161.917 1224.33C163.527 1224.33 164.833 1223.03 164.833 1221.42C164.833 1219.81 163.527 1218.5 161.917 1218.5C160.306 1218.5 159 1219.81 159 1221.42C159 1223.03 160.306 1224.33 161.917 1224.33Z" fill="#2563EB" />
          <path d="M169.617 1194.45C169.508 1194.31 169.368 1194.2 169.209 1194.12C169.049 1194.04 168.873 1194 168.695 1194H141.745L141.22 1192.33C141.162 1192.15 141.062 1191.99 140.928 1191.86C140.794 1191.73 140.63 1191.63 140.45 1191.57L135.667 1190.1C135.52 1190.06 135.365 1190.04 135.212 1190.06C135.059 1190.07 134.91 1190.12 134.774 1190.19C134.499 1190.33 134.294 1190.58 134.203 1190.88C134.111 1191.18 134.142 1191.5 134.287 1191.77C134.433 1192.05 134.681 1192.25 134.978 1192.34L139.167 1193.63L144.51 1210.51L142.608 1212.07L142.457 1212.22C141.986 1212.77 141.72 1213.46 141.703 1214.18C141.686 1214.9 141.919 1215.6 142.363 1216.17C142.681 1216.55 143.085 1216.86 143.543 1217.06C144.001 1217.27 144.5 1217.36 145 1217.33H164.472C164.781 1217.33 165.078 1217.21 165.297 1216.99C165.515 1216.77 165.638 1216.48 165.638 1216.17C165.638 1215.86 165.515 1215.56 165.297 1215.34C165.078 1215.12 164.781 1215 164.472 1215H144.813C144.679 1215 144.548 1214.96 144.433 1214.89C144.319 1214.82 144.224 1214.72 144.158 1214.6C144.092 1214.48 144.058 1214.35 144.058 1214.22C144.059 1214.08 144.094 1213.95 144.16 1213.83L146.972 1211.5H164.973C165.24 1211.51 165.501 1211.42 165.713 1211.26C165.926 1211.1 166.076 1210.87 166.14 1210.61L169.873 1195.45C169.909 1195.27 169.904 1195.09 169.86 1194.92C169.815 1194.75 169.732 1194.59 169.617 1194.45Z" fill="#2563EB" />
        </svg>
      );
    case "inventory":
      return (
        <svg viewBox="124 1284 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="124" y="1284" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M171.833 1314.81H166V1321.75L163.667 1320.21L161.333 1321.75V1314.81H155.5C154.858 1314.81 154.333 1315.33 154.333 1315.97V1329.84C154.333 1330.48 154.858 1331 155.5 1331H171.833C172.475 1331 173 1330.48 173 1329.84V1315.97C173 1315.33 172.475 1314.81 171.833 1314.81ZM143.833 1310.19H160.167C160.808 1310.19 161.333 1309.67 161.333 1309.03V1295.16C161.333 1294.52 160.808 1294 160.167 1294H154.333V1300.94L152 1299.4L149.667 1300.94V1294H143.833C143.192 1294 142.667 1294.52 142.667 1295.16V1309.03C142.667 1309.67 143.192 1310.19 143.833 1310.19ZM148.5 1314.81H142.667V1321.75L140.333 1320.21L138 1321.75V1314.81H132.167C131.525 1314.81 131 1315.33 131 1315.97V1329.84C131 1330.48 131.525 1331 132.167 1331H148.5C149.142 1331 149.667 1330.48 149.667 1329.84V1315.97C149.667 1315.33 149.142 1314.81 148.5 1314.81Z" fill="#2563EB" />
        </svg>
      );
    case "insights":
      return (
        <svg viewBox="124 1388 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="124" y="1388" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M166.7 1397.1H162.5C161.943 1397.1 161.409 1397.32 161.015 1397.72C160.621 1398.11 160.4 1398.64 160.4 1399.2V1434.88H168.8V1399.2C168.8 1398.64 168.579 1398.11 168.185 1397.72C167.791 1397.32 167.257 1397.1 166.7 1397.1ZM154.1 1409.7H149.9C149.343 1409.7 148.809 1409.92 148.415 1410.32C148.021 1410.71 147.8 1411.24 147.8 1411.8V1434.88H156.2V1411.8C156.2 1411.24 155.979 1410.71 155.585 1410.32C155.191 1409.92 154.657 1409.7 154.1 1409.7ZM141.5 1422.3H137.3C136.743 1422.3 136.209 1422.52 135.815 1422.92C135.421 1423.31 135.2 1423.84 135.2 1424.4V1434.88H143.6V1424.4C143.6 1423.84 143.379 1423.31 142.985 1422.92C142.591 1422.52 142.057 1422.3 141.5 1422.3Z" fill="#2563EB" />
        </svg>
      );
  }
}

function IntegrationIcon({ icon }: { icon: InventoryIntegrationCard["icon"] }) {
  switch (icon) {
    case "gst": // icon-park-solid:bill
      return (
        <svg viewBox="168 3600 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="168" y="3600" width="64" height="64" rx="8" fill="#2563EB" />
          <mask id="mob-bill-mask" style={{ maskType: "luminance" }} maskUnits="userSpaceOnUse" x="185" y="3611" width="30" height="42">
            <path d="M186 3614C186 3613.47 186.211 3612.96 186.586 3612.59C186.961 3612.21 187.47 3612 188 3612H212C212.53 3612 213.039 3612.21 213.414 3612.59C213.789 3612.96 214 3613.47 214 3614V3652L207 3647L200 3652L193 3647L186 3652V3614Z" fill="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
            <path d="M194 3630H206M194 3638H206M194 3622H206" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="black" />
          </mask>
          <g mask="url(#mob-bill-mask)">
            <rect x="176" y="3608" width="48" height="48" fill="#2563EB" />
          </g>
        </svg>
      );
    case "upi": // boxicons:calculator-filled
      return (
        <svg viewBox="376 3600 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="376" y="3600" width="64" height="64" rx="8" fill="#2563EB" />
          <path d="M420 3612H396C393.8 3612 392 3613.8 392 3616V3648C392 3650.2 393.8 3652 396 3652H420C422.2 3652 424 3650.2 424 3648V3616C424 3613.8 422.2 3612 420 3612ZM402 3646H398V3642H402V3646ZM402 3638H398V3634H402V3638ZM402 3630H398V3626H402V3630ZM410 3646H406V3642H410V3646ZM410 3638H406V3634H410V3638ZM410 3630H406V3626H410V3630ZM418 3646H414V3634H418V3646ZM418 3630H414V3626H418V3630ZM420 3622H396V3616H420V3622Z" fill="#2563EB" />
        </svg>
      );
    case "whatsapp": // fa7-solid:suitcase
      return (
        <svg viewBox="584 3600 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="584" y="3600" width="64" height="64" rx="8" fill="#2563EB" />
          <path d="M611.8 3616.4H620.2C620.53 3616.4 620.8 3616.67 620.8 3617V3620H611.2V3617C611.2 3616.67 611.47 3616.4 611.8 3616.4ZM607.6 3617V3648.8H624.4V3617C624.4 3614.68 622.518 3612.8 620.2 3612.8H611.8C609.483 3612.8 607.6 3614.68 607.6 3617ZM628 3620V3648.8H630.4C633.048 3648.8 635.2 3646.65 635.2 3644V3624.8C635.2 3622.15 633.048 3620 630.4 3620H628ZM604 3648.8V3620H601.6C598.953 3620 596.8 3622.15 596.8 3624.8V3644C596.8 3646.65 598.953 3648.8 601.6 3648.8H604Z" fill="#2563EB" />
        </svg>
      );
    case "barcode": // boxicons:barcode
      return (
        <svg viewBox="792 3600 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="792" y="3600" width="64" height="64" rx="8" fill="#2563EB" />
          <path d="M810 3618H814V3646H810V3618ZM836 3618H842V3646H836V3618ZM816 3618H818V3646H816V3618ZM832 3618H834V3646H832V3618ZM824 3618H830V3646H824V3618ZM820 3618H822V3646H820V3618ZM806 3618H808V3646H806V3618Z" fill="#2563EB" />
        </svg>
      );
    case "printer": // at-icons:printer
      return (
        <svg viewBox="1000 3600 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="1000" y="3600" width="64" height="64" rx="8" fill="#2563EB" />
          <path d="M1044 3650C1044 3650.8 1043.68 3651.56 1043.12 3652.12C1042.56 3652.68 1041.8 3653 1041 3653H1023C1022.2 3653 1021.44 3652.68 1020.88 3652.12C1020.32 3651.56 1020 3650.8 1020 3650V3638H1044V3650ZM1023 3650H1041V3647H1023V3650ZM1023 3644H1032V3641H1023V3644ZM1035 3641V3644H1041V3641H1035Z" fill="#2563EB" />
          <path d="M1047 3623C1048.59 3623 1050.12 3623.63 1051.24 3624.76C1052.37 3625.88 1053 3627.41 1053 3629V3641C1053 3642.59 1052.37 3644.12 1051.24 3645.24C1050.12 3646.37 1048.59 3647 1047 3647V3638C1047 3637.2 1046.68 3636.44 1046.12 3635.88C1045.56 3635.32 1044.8 3635 1044 3635H1020C1019.2 3635 1018.44 3635.32 1017.88 3635.88C1017.32 3636.44 1017 3637.2 1017 3638V3647C1015.41 3647 1013.88 3646.37 1012.76 3645.24C1011.63 3644.12 1011 3642.59 1011 3641V3629C1011 3627.41 1011.63 3625.88 1012.76 3624.76C1013.88 3623.63 1015.41 3623 1017 3623H1047ZM1047 3626C1046.2 3626 1045.44 3626.32 1044.88 3626.88C1044.32 3627.44 1044 3628.2 1044 3629C1044 3629.8 1044.32 3630.56 1044.88 3631.12C1045.44 3631.68 1046.2 3632 1047 3632C1047.8 3632 1048.56 3631.68 1049.12 3631.12C1049.68 3630.56 1050 3629.8 1050 3629C1050 3628.2 1049.68 3627.44 1049.12 3626.88C1048.56 3626.32 1047.8 3626 1047 3626ZM1041 3611C1041.8 3611 1042.56 3611.32 1043.12 3611.88C1043.68 3612.44 1044 3613.2 1044 3614V3620H1020V3614C1020 3613.2 1020.32 3612.44 1020.88 3611.88C1021.44 3611.32 1022.2 3611 1023 3611H1041Z" fill="#2563EB" />
        </svg>
      );
    case "cloud": // game-icons:weight
      return (
        <svg viewBox="1208 3600 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="1208" y="3600" width="64" height="64" rx="8" fill="#2563EB" />
          <path d="M1240 3612.31C1235.77 3612.31 1232.31 3615.77 1232.31 3620C1232.31 3622.42 1233.45 3624.59 1235.21 3626H1228L1219 3653H1261L1252 3626H1244.79C1246.55 3624.59 1247.69 3622.42 1247.69 3620C1247.69 3615.77 1244.23 3612.31 1240 3612.31ZM1240 3615.69C1242.4 3615.69 1244.31 3617.6 1244.31 3620C1244.31 3622.4 1242.4 3624.31 1240 3624.31C1237.6 3624.31 1235.69 3622.4 1235.69 3620C1235.69 3617.6 1237.6 3615.69 1240 3615.69ZM1232.29 3634.71H1234.5V3637.83L1237.67 3634.71H1240.23L1236.11 3638.76L1240.65 3643.26H1237.89L1234.5 3639.89V3643.26H1232.29V3634.71ZM1243.54 3636.71C1243.98 3636.71 1244.38 3636.79 1244.71 3636.97C1245.05 3637.14 1245.37 3637.42 1245.65 3637.8V3636.85H1247.71V3642.61C1247.71 3643.64 1247.38 3644.43 1246.73 3644.97C1246.08 3645.51 1245.14 3645.79 1243.9 3645.79C1243.5 3645.79 1243.11 3645.76 1242.74 3645.69C1242.36 3645.63 1241.98 3645.54 1241.61 3645.41V3643.82C1241.97 3644.02 1242.32 3644.18 1242.67 3644.28C1243.01 3644.38 1243.36 3644.43 1243.7 3644.43C1244.37 3644.43 1244.87 3644.28 1245.18 3643.99C1245.49 3643.7 1245.65 3643.24 1245.65 3642.61V3642.17C1245.37 3642.54 1245.05 3642.82 1244.71 3642.99C1244.38 3643.17 1243.98 3643.26 1243.54 3643.26C1242.75 3643.26 1242.11 3642.95 1241.6 3642.34C1241.09 3641.72 1240.83 3640.93 1240.83 3639.98C1240.83 3639.02 1241.09 3638.24 1241.6 3637.63C1242.11 3637.01 1242.75 3636.71 1243.54 3636.71ZM1244.3 3638.18C1243.87 3638.18 1243.54 3638.34 1243.31 3638.65C1243.07 3638.96 1242.95 3639.41 1242.95 3639.98C1242.95 3640.57 1243.07 3641.01 1243.3 3641.32C1243.52 3641.62 1243.86 3641.77 1244.3 3641.77C1244.72 3641.77 1245.06 3641.61 1245.29 3641.3C1245.53 3640.99 1245.65 3640.55 1245.65 3639.98C1245.65 3639.41 1245.53 3638.96 1245.29 3638.65C1245.06 3638.34 1244.72 3638.18 1244.3 3638.18H1244.3Z" fill="#2563EB" />
        </svg>
      );
  }
}

function WhyFitIcon({ index }: { index: number }) {
  switch (index) {
    case 0: // mingcute:bill-2-fill
      return (
        <svg viewBox="124 1892 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="124" y="1892" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M160.312 1932.55L155.542 1935.49C154.931 1935.82 154.319 1935.82 153.708 1935.49L148.938 1932.55L144.167 1935.49C142.912 1936.15 141.575 1935.41 141.5 1934V1923.5H138C137.006 1923.44 136.308 1922.74 136.25 1921.75V1908.62C136.341 1906.13 138.126 1904.34 140.625 1904.25H162.5C163.211 1904.27 163.884 1904.38 164.544 1904.66C166.516 1905.5 167.68 1907.4 167.75 1909.5V1934C167.689 1935.13 166.663 1936.02 165.51 1935.68L165.083 1935.49L160.312 1932.55ZM150.25 1920C148.432 1920.1 147.788 1922.49 149.48 1923.32C149.72 1923.44 149.983 1923.5 150.25 1923.5H157.25C158.055 1923.45 158.764 1922.97 158.955 1922.15C159.217 1921.02 158.353 1920.06 157.25 1920H150.25ZM139.75 1920H141.5V1908.62C141.462 1908.15 141.131 1907.75 140.625 1907.75C140.119 1907.75 139.789 1908.15 139.75 1908.62V1920ZM150.25 1913C148.141 1913.12 147.865 1915.99 149.849 1916.45L150.25 1916.5H159C159.805 1916.45 160.514 1915.97 160.705 1915.15C160.967 1914.02 160.103 1913.06 159 1913H150.25Z" fill="#2563EB" />
        </svg>
      );
    case 1: // wpf:maintenance
      return (
        <svg viewBox="748 1892 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="748" y="1892" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M758.02 1900L756 1902.02L759.558 1908.17L761.866 1907.84L775.952 1921.92L774.751 1923.08C774.135 1923.69 774.135 1924.62 774.751 1925.24L775.375 1925.87C775.991 1926.48 776.932 1926.48 777.394 1925.87L779.222 1927.69C779.068 1928.62 779.222 1929.71 779.991 1930.48L788.308 1938.75C790 1940.44 792.769 1940.44 794.462 1938.75C796.462 1936.9 796.443 1934.14 794.751 1932.45L786.482 1924.13C785.712 1923.36 784.615 1923.06 783.692 1923.36L781.672 1921.54C782.134 1920.92 782.134 1919.98 781.672 1919.52L781.095 1918.94C780.956 1918.8 780.788 1918.68 780.602 1918.6C780.416 1918.52 780.216 1918.48 780.014 1918.48C779.812 1918.48 779.612 1918.52 779.426 1918.6C779.24 1918.68 779.072 1918.8 778.932 1918.94L777.923 1919.95L763.837 1905.87L764.172 1903.56L758.02 1900ZM788.02 1900.05C784.985 1899.8 780.96 1901.81 779.077 1903.56C776.76 1905.87 777.138 1908.9 778.98 1911.83L775.712 1915.1L778.02 1917.69C779.251 1916.62 781.066 1916.62 782.297 1917.69L782.923 1918.32L783.068 1918.46L784.414 1917.12C787.195 1918.75 790.091 1918.99 792.298 1916.78C794.452 1914.78 796.788 1909.85 795.711 1906.92L791.385 1911.39C790.769 1912.01 789.837 1912.01 789.222 1911.39L784.749 1906.92C784.603 1906.78 784.487 1906.62 784.408 1906.43C784.329 1906.24 784.288 1906.04 784.288 1905.84C784.288 1905.64 784.329 1905.44 784.408 1905.25C784.487 1905.07 784.603 1904.9 784.749 1904.76L789.223 1900.29C788.838 1900.15 788.454 1900.08 788.02 1900.05ZM771.097 1919.23L765.518 1924.81C764.919 1924.68 764.306 1924.61 763.692 1924.62C759.385 1924.62 756 1928 756 1932.31C756 1936.62 759.385 1940 763.692 1940C768 1940 771.385 1936.62 771.385 1932.31C771.385 1931.52 771.26 1930.76 771.048 1930.05L774.317 1926.78L773.837 1926.15C772.606 1924.92 772.615 1923.06 773.692 1921.83L771.097 1919.23ZM783.02 1926.25C783.212 1926.25 783.394 1926.29 783.548 1926.44L792.635 1935.53C792.943 1935.84 792.943 1936.33 792.635 1936.63C792.328 1936.94 791.835 1936.94 791.528 1936.63L782.443 1927.55C782.135 1927.24 782.135 1926.75 782.443 1926.44C782.597 1926.29 782.828 1926.25 783.02 1926.25ZM764.751 1928.32L767.683 1931.25L766.625 1935.24L762.635 1936.3L759.702 1933.36L760.76 1929.37L764.751 1928.32Z" fill="#2563EB" />
        </svg>
      );
    case 2: // entypo:bar-graph
      return (
        <svg viewBox="124 2004 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="124" y="2004" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M166.7 2013.1H162.5C161.943 2013.1 161.409 2013.32 161.015 2013.72C160.621 2014.11 160.4 2014.64 160.4 2015.2V2050.88H168.8V2015.2C168.8 2014.64 168.579 2014.11 168.185 2013.72C167.791 2013.32 167.257 2013.1 166.7 2013.1ZM154.1 2025.7H149.9C149.343 2025.7 148.809 2025.92 148.415 2026.32C148.021 2026.71 147.8 2027.24 147.8 2027.8V2050.88H156.2V2027.8C156.2 2027.24 155.979 2026.71 155.585 2026.32C155.191 2025.92 154.657 2025.7 154.1 2025.7ZM141.5 2038.3H137.3C136.743 2038.3 136.209 2038.52 135.815 2038.92C135.421 2039.31 135.2 2039.84 135.2 2040.4V2050.88H143.6V2040.4C143.6 2039.84 143.379 2039.31 142.985 2038.92C142.591 2038.52 142.057 2038.3 141.5 2038.3Z" fill="#2563EB" />
        </svg>
      );
    case 3: // boxicons:calendar-alt-filled
      return (
        <svg viewBox="748 2004 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="748" y="2004" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M788.25 2018H784.75V2014.5H781.25V2018H770.75V2014.5H767.25V2018H763.75C761.825 2018 760.25 2019.57 760.25 2021.5V2023.25H791.75V2021.5C791.75 2019.57 790.175 2018 788.25 2018ZM760.25 2046C760.25 2047.92 761.825 2049.5 763.75 2049.5H788.25C790.175 2049.5 791.75 2047.92 791.75 2046V2025H760.25V2046ZM781.25 2032H784.75V2035.5H781.25V2032ZM781.25 2039H784.75V2042.5H781.25V2039ZM774.25 2032H777.75V2035.5H774.25V2032ZM774.25 2039H777.75V2042.5H774.25V2039ZM767.25 2032H770.75V2035.5H767.25V2032ZM767.25 2039H770.75V2042.5H767.25V2039Z" fill="#2563EB" />
        </svg>
      );
    case 4: // basil:document-solid
      return (
        <svg viewBox="124 2116 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="124" y="2116" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M155.938 2127.38C155.938 2127.26 155.891 2127.15 155.809 2127.07C155.727 2126.98 155.616 2126.94 155.5 2126.94H143.25C141.974 2126.94 140.75 2127.44 139.847 2128.35C138.945 2129.25 138.438 2130.47 138.438 2131.75V2156.25C138.438 2157.53 138.945 2158.75 139.847 2159.65C140.75 2160.56 141.974 2161.06 143.25 2161.06H160.75C162.026 2161.06 163.25 2160.56 164.153 2159.65C165.055 2158.75 165.562 2157.53 165.562 2156.25V2139.01C165.562 2138.89 165.516 2138.78 165.434 2138.7C165.352 2138.62 165.241 2138.57 165.125 2138.57H157.25C156.902 2138.57 156.568 2138.43 156.322 2138.19C156.076 2137.94 155.938 2137.61 155.938 2137.26V2127.38ZM157.25 2144.44C157.598 2144.44 157.932 2144.58 158.178 2144.82C158.424 2145.07 158.562 2145.4 158.562 2145.75C158.562 2146.1 158.424 2146.43 158.178 2146.68C157.932 2146.92 157.598 2147.06 157.25 2147.06H146.75C146.402 2147.06 146.068 2146.92 145.822 2146.68C145.576 2146.43 145.438 2146.1 145.438 2145.75C145.438 2145.4 145.576 2145.07 145.822 2144.82C146.068 2144.58 146.402 2144.44 146.75 2144.44H157.25ZM157.25 2151.44C157.598 2151.44 157.932 2151.58 158.178 2151.82C158.424 2152.07 158.562 2152.4 158.562 2152.75C158.562 2153.1 158.424 2153.43 158.178 2153.68C157.932 2153.92 157.598 2154.06 157.25 2154.06H146.75C146.402 2154.06 146.068 2153.92 145.822 2153.68C145.576 2153.43 145.438 2153.1 145.438 2152.75C145.438 2152.4 145.576 2152.07 145.822 2151.82C146.068 2151.58 146.402 2151.44 146.75 2151.44H157.25Z" fillRule="evenodd" clipRule="evenodd" fill="#2563EB" />
          <path d="M158.562 2127.94C158.562 2127.62 158.9 2127.42 159.151 2127.62C159.363 2127.79 159.551 2127.99 159.716 2128.22L164.989 2135.56C165.108 2135.73 164.978 2135.94 164.772 2135.94H159C158.884 2135.94 158.773 2135.9 158.691 2135.82C158.609 2135.73 158.562 2135.62 158.562 2135.51V2127.94Z" fill="#2563EB" />
        </svg>
      );
    default: // lineicons:hand-shake
      return (
        <svg viewBox="748 2116 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="748" y="2116" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M775.694 2134.3L775.678 2134.29L774.29 2133.35C773.338 2132.71 772.201 2132.4 771.055 2132.47C769.909 2132.53 768.817 2132.98 767.945 2133.72L764.537 2136.64C764.3 2136.85 763.997 2136.96 763.683 2136.96H759.812C759.464 2136.96 759.131 2137.1 758.884 2137.34C758.638 2137.59 758.5 2137.92 758.5 2138.27V2148.82C758.5 2149.55 759.088 2150.14 759.812 2150.14H763.466C763.653 2150.14 763.837 2150.17 764.007 2150.25C764.177 2150.33 764.328 2150.44 764.452 2150.58L768.545 2155.23C769.182 2155.96 770.063 2156.42 771.021 2156.54C771.978 2156.66 772.945 2156.42 773.739 2155.87L774.936 2155.05L776.221 2155.48C777.014 2155.75 777.873 2155.76 778.672 2155.51C779.471 2155.26 780.169 2154.75 780.664 2154.08L781.486 2152.95L782.057 2153.03C782.847 2153.14 783.651 2153 784.362 2152.64C785.073 2152.28 785.658 2151.71 786.04 2151.01L786.125 2150.86H792.188C792.536 2150.86 792.869 2150.72 793.116 2150.47C793.362 2150.23 793.5 2149.89 793.5 2149.54V2138.27C793.5 2137.92 793.362 2137.59 793.116 2137.34C792.869 2137.1 792.536 2136.96 792.188 2136.96H788.318C788.003 2136.96 787.699 2136.85 787.461 2136.64L784.505 2134.09C783.272 2133.02 781.687 2132.45 780.058 2132.49C778.429 2132.53 776.873 2133.18 775.692 2134.3M772.822 2135.53L773.806 2136.19L770.376 2139.64C770.006 2140.01 769.714 2140.46 769.518 2140.94C769.321 2141.43 769.223 2141.95 769.23 2142.47C769.238 2143 769.349 2143.51 769.559 2143.99C769.769 2144.48 770.073 2144.91 770.452 2145.27L770.571 2145.38C771.989 2146.73 774.18 2146.84 775.718 2145.63L779.357 2142.77L784.006 2147.24C784.214 2147.44 784.35 2147.7 784.394 2147.99C784.438 2148.27 784.387 2148.56 784.25 2148.82L784.206 2148.89L784.181 2148.94L783.735 2149.76C783.608 2149.99 783.413 2150.18 783.176 2150.3C782.939 2150.42 782.672 2150.46 782.408 2150.43L781.063 2150.25C780.829 2150.22 780.591 2150.25 780.374 2150.34C780.157 2150.43 779.968 2150.58 779.829 2150.77L778.544 2152.53C778.38 2152.75 778.147 2152.92 777.881 2153C777.615 2153.09 777.329 2153.09 777.064 2153L775.156 2152.35C774.962 2152.28 774.756 2152.26 774.553 2152.29C774.35 2152.32 774.156 2152.4 773.988 2152.51L772.248 2153.71C771.983 2153.9 771.661 2153.98 771.341 2153.94C771.022 2153.9 770.728 2153.74 770.515 2153.5L766.422 2148.85C766.052 2148.43 765.597 2148.09 765.087 2147.86C764.577 2147.63 764.024 2147.51 763.465 2147.51H761.125V2139.58H763.682C764.621 2139.58 765.53 2139.25 766.244 2138.64L769.653 2135.72C770.089 2135.34 770.635 2135.12 771.208 2135.09C771.781 2135.05 772.349 2135.21 772.825 2135.53M787.035 2148.23C787.042 2147.7 786.938 2147.16 786.73 2146.67C786.523 2146.17 786.216 2145.72 785.828 2145.35L781.416 2141.11C781.614 2140.85 781.713 2140.54 781.694 2140.22C781.674 2139.9 781.538 2139.6 781.312 2139.37C781.085 2139.14 780.783 2139.01 780.462 2138.99C780.142 2138.97 779.826 2139.07 779.573 2139.26L778.688 2139.96L778.583 2140.04L774.099 2143.56C773.851 2143.76 773.541 2143.86 773.226 2143.84C772.91 2143.83 772.611 2143.7 772.383 2143.48L772.264 2143.37C772.137 2143.25 772.036 2143.1 771.966 2142.94C771.896 2142.78 771.859 2142.61 771.856 2142.44C771.854 2142.26 771.886 2142.09 771.952 2141.93C772.017 2141.76 772.114 2141.62 772.238 2141.49L777.426 2136.28C778.129 2135.57 779.073 2135.16 780.069 2135.12C781.065 2135.08 782.038 2135.42 782.792 2136.07L785.744 2138.63C786.46 2139.24 787.374 2139.58 788.32 2139.58H790.875V2148.23H787.035Z" fill="#2563EB" />
          <path d="M787.035 2148.23C787.042 2147.7 786.938 2147.16 786.73 2146.67C786.523 2146.17 786.216 2145.72 785.828 2145.35L781.416 2141.11C781.614 2140.85 781.713 2140.54 781.694 2140.22C781.674 2139.9 781.538 2139.6 781.312 2139.37C781.085 2139.14 780.783 2139.01 780.462 2138.99C780.142 2138.97 779.826 2139.07 779.573 2139.26L778.688 2139.96L778.583 2140.04L774.099 2143.56C773.851 2143.76 773.541 2143.86 773.226 2143.84C772.91 2143.83 772.611 2143.7 772.383 2143.48L772.264 2143.37C772.137 2143.25 772.036 2143.1 771.966 2142.94C771.896 2142.78 771.859 2142.61 771.856 2142.44C771.854 2142.26 771.886 2142.09 771.952 2141.93C772.017 2141.76 772.114 2141.62 772.238 2141.49L777.426 2136.28C778.129 2135.57 779.073 2135.16 780.069 2135.12C781.065 2135.08 782.038 2135.42 782.792 2136.07L785.744 2138.63C786.46 2139.24 787.374 2139.58 788.32 2139.58H790.875V2148.23H787.035Z" fill="#2563EB" />
        </svg>
      );
  }
}

function SecurityIcon({ icon }: { icon: InventorySecurityCard["icon"] }) {
  switch (icon) {
    case "otp": // at-icons:lock
      return (
        <svg viewBox="124 6202 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="124" y="6202" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M152 6211.62C154.785 6211.62 157.455 6212.73 159.425 6214.7C161.394 6216.67 162.5 6219.34 162.5 6222.12V6227.38L163.036 6227.4C164.329 6227.53 165.527 6228.14 166.397 6229.11C167.268 6230.07 167.75 6231.33 167.75 6232.62V6243.12C167.75 6244.52 167.197 6245.85 166.212 6246.84C165.228 6247.82 163.892 6248.38 162.5 6248.38H141.5C140.108 6248.38 138.772 6247.82 137.788 6246.84C136.803 6245.85 136.25 6244.52 136.25 6243.12V6232.62C136.25 6231.23 136.803 6229.9 137.788 6228.91C138.772 6227.93 140.108 6227.38 141.5 6227.38V6222.12C141.5 6219.34 142.606 6216.67 144.575 6214.7C146.545 6212.73 149.215 6211.62 152 6211.62ZM152 6232.62C151.304 6232.62 150.636 6232.9 150.144 6233.39C149.652 6233.89 149.375 6234.55 149.375 6235.25V6240.5C149.375 6241.2 149.652 6241.86 150.144 6242.36C150.636 6242.85 151.304 6243.12 152 6243.12C152.696 6243.12 153.364 6242.85 153.856 6242.36C154.348 6241.86 154.625 6241.2 154.625 6240.5V6235.25C154.625 6234.55 154.348 6233.89 153.856 6233.39C153.364 6232.9 152.696 6232.62 152 6232.62ZM152 6216.88C150.608 6216.88 149.272 6217.43 148.288 6218.41C147.303 6219.4 146.75 6220.73 146.75 6222.12V6227.38H157.25V6222.12C157.25 6220.73 156.697 6219.4 155.712 6218.41C154.728 6217.43 153.392 6216.88 152 6216.88Z" fill="#2563EB" />
        </svg>
      );
    case "encryption": // garden:security-26
      return (
        <svg viewBox="124 6306 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="124" y="6306" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M166.054 6324.1L152.323 6317.99C152.222 6317.94 152.112 6317.92 152 6317.92C151.889 6317.92 151.778 6317.94 151.677 6317.99L137.947 6324.1C137.805 6324.16 137.683 6324.26 137.597 6324.39C137.512 6324.52 137.464 6324.67 137.462 6324.82V6329.15C137.462 6337.1 142.211 6346.73 151.71 6350.06C151.898 6350.12 152.103 6350.12 152.291 6350.06C161.79 6346.73 166.539 6337.1 166.539 6329.15V6324.82C166.536 6324.67 166.489 6324.52 166.403 6324.39C166.317 6324.26 166.196 6324.16 166.054 6324.1ZM159.573 6329.44L151.044 6340.3C150.92 6340.46 150.765 6340.59 150.588 6340.68C150.41 6340.77 150.216 6340.83 150.017 6340.84L149.933 6340.84C149.557 6340.84 149.197 6340.69 148.931 6340.43L144.537 6336.03C144.272 6335.77 144.124 6335.41 144.124 6335.03C144.125 6334.66 144.274 6334.3 144.54 6334.03C144.805 6333.77 145.165 6333.62 145.541 6333.62C145.916 6333.62 146.275 6333.77 146.54 6334.04L149.807 6337.3L157.351 6327.7C157.586 6327.42 157.923 6327.24 158.289 6327.2C158.655 6327.16 159.022 6327.26 159.311 6327.49C159.601 6327.72 159.79 6328.05 159.839 6328.42C159.889 6328.78 159.794 6329.15 159.575 6329.45L159.573 6329.44Z" fill="#2563EB" />
        </svg>
      );
    case "multilayer": // bxs:layer
      return (
        <svg viewBox="124 6410 56 56" className="w-[56px] h-[56px] shrink-0" aria-hidden="true">
          <rect opacity="0.15" x="124" y="6410" width="56" height="56" rx="8" fill="#2563EB" />
          <path d="M168.597 6429.47L152.808 6420.72C152.549 6420.58 152.258 6420.5 151.961 6420.5C151.665 6420.5 151.374 6420.58 151.114 6420.72L135.403 6429.4C135.13 6429.55 134.902 6429.77 134.744 6430.04C134.585 6430.31 134.501 6430.61 134.501 6430.93C134.5 6431.24 134.583 6431.55 134.741 6431.81C134.899 6432.08 135.125 6432.31 135.398 6432.46L151.186 6441.28C151.446 6441.42 151.739 6441.5 152.037 6441.5C152.335 6441.5 152.629 6441.42 152.889 6441.28L168.6 6432.53C168.873 6432.38 169.101 6432.16 169.259 6431.89C169.417 6431.62 169.5 6431.31 169.5 6431C169.5 6430.69 169.416 6430.38 169.257 6430.11C169.098 6429.84 168.87 6429.62 168.597 6429.47Z" fill="#2563EB" />
          <path d="M152 6444.75L137.099 6436.47L135.399 6439.53L151.149 6448.28C151.409 6448.42 151.702 6448.5 151.999 6448.5C152.296 6448.5 152.589 6448.42 152.849 6448.28L168.599 6439.53L166.899 6436.47L152 6444.75Z" fill="#2563EB" />
          <path d="M152 6451.75L137.099 6443.47L135.399 6446.53L151.149 6455.28C151.409 6455.42 151.702 6455.5 151.999 6455.5C152.296 6455.5 152.589 6455.42 152.849 6455.28L168.599 6446.53L166.899 6443.47L152 6451.75Z" fill="#2563EB" />
        </svg>
      );
  }
}

/** Figma-matched Solution Page: Billing Software with Inventory Management (node 117:1436). */
export function InventoryManagementSolutionPage() {
  const { lang, setLang } = useAuth();
  const scopeRef = useRef<HTMLDivElement>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<"login" | "signup">("login");
  const [planTab, setPlanTab] = useState<"desktop" | "mobile">("desktop");
  const [rawPlans, setRawPlans] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    apiClient
      .get<any[]>("/subscriptions/plans")
      .then((res) => {
        if (isMounted && Array.isArray(res) && res.length > 0) {
          setRawPlans(res);
        }
      })
      .catch((err) => {
        console.warn("Falling back to default inventory plans:", err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useHomeGsap(scopeRef);

  const handleToggleLang = useCallback(() => {
    setLang(lang === "gu" ? "en" : "gu");
  }, [lang, setLang]);

  const handleOpenLogin = useCallback(() => {
    setLoginMode("login");
    setIsLoginModalOpen(true);
  }, []);

  const handleOpenSignup = useCallback(() => {
    setLoginMode("signup");
    setIsLoginModalOpen(true);
  }, []);

  const handleScrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const activePlans: InventoryPlan[] = useMemo(() => {
    if (rawPlans.length === 0) {
      return [];
    }

    const filtered = rawPlans.filter((p) => {
      if (!p.platform) return true;
      return String(p.platform).toLowerCase() === planTab;
    });
    const source = filtered.length > 0 ? filtered : rawPlans;
    const isGu = lang === "gu";

    return source.map((p) => {
      const monthly = Number(p.monthlyPrice) || 0;
      const yearly = Number(p.yearlyPrice) || monthly;
      const annualTotal = Number(p.annualTotal) || yearly * 12;
      const isPopular = Boolean(
        p.isPopular ||
          p.popular ||
          (typeof p.badge === "string" && p.badge.toUpperCase().includes("POPULAR"))
      );
      const rawBadge = typeof p.badge === "string" ? p.badge.trim() : "";
      const badgeLabel = isPopular
        ? rawBadge && rawBadge.toUpperCase().includes("POPULAR")
          ? "Most Popular"
          : rawBadge || "Most Popular"
        : rawBadge || undefined;

      const rawFeatures: string[] =
        isGu && Array.isArray(p.featuresGujarati) && p.featuresGujarati.length > 0
          ? p.featuresGujarati
          : Array.isArray(p.features)
          ? p.features
          : [];

      const displayPrice = planTab === "desktop" ? annualTotal : monthly;
      const isFree = displayPrice === 0;
      const annualSavings = Math.max(0, monthly * 12 - annualTotal);

      return {
        id: String(p.id || p.tier || p.name),
        name: (isGu ? p.nameGujarati || p.name : p.name) || "Plan",
        pricePrefix: isFree ? "Lifetime" : undefined,
        price: isFree ? "Free" : `₹ ${displayPrice.toLocaleString("en-IN")}`,
        period: isFree ? "" : planTab === "desktop" ? "/ year" : "/ month",
        badge: badgeLabel,
        highlight: isPopular,
        promoPill: isFree
          ? "Limited Access"
          : annualSavings > 0
          ? "Save "
          : p.discountPercent
          ? "Save "
          : "1 Year Plan",
        promoHighlight: isFree
          ? undefined
          : annualSavings > 0
          ? `₹${annualSavings.toLocaleString("en-IN")}`
          : p.discountPercent
          ? `${p.discountPercent}%`
          : undefined,
        promoSuffix: isFree
          ? undefined
          : annualSavings > 0 || p.discountPercent
          ? " on annual plan!"
          : undefined,
        description:
          (isGu ? p.subtitleGujarati || p.subtitle : p.subtitle) ||
          "Perfect for getting started",
        features: rawFeatures.slice(0, 5),
        cta: p.ctaText || "Start Trial",
      };
    });
  }, [rawPlans, planTab, lang]);

  return (
    <div
      ref={scopeRef}
      className="home-landing-scope min-h-screen bg-white text-[#171b35] tracking-normal selection:bg-[#2563eb]/15 selection:text-[#171b35] overflow-x-clip"
      style={{
        fontFamily: "var(--font-inter), Inter, sans-serif",
      }}
    >
      <HomeHeader
        lang={lang}
        activeNav="solution"
        onToggleLang={handleToggleLang}
        onOpenLogin={handleOpenLogin}
        onOpenDemo={() => setIsDemoModalOpen(true)}
      />

      <main className="pb-0">
        {/* 1. BREADCRUMB BAR */}
        <div className="pt-3 sm:pt-4 pb-3 sm:pb-4 bg-white">
          <div className={HOME_CONTAINER}>
            <nav
              data-gsap="hero-stagger"
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[13px] sm:text-[14px] font-medium leading-[20px] text-[#667085]"
            >
              <Link href="/" className="hover:text-[#2563eb] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              <Link
                href="/features"
                className="hover:text-[#2563eb] transition-colors"
              >
                Solution
              </Link>
              <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="text-[#667085]" aria-current="page">
                Billing Software with Inventory Management
              </span>
            </nav>
          </div>
        </div>

        {/* 2. HERO SECTION (Exact Figma node 2028:1481) */}
        <section className="relative overflow-hidden bg-[#f8faff]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
            <img
              src="/images/inventory-management/hero-wave-bg.webp"
              alt=""
              aria-hidden="true"
              className="absolute h-[159.5%] left-[-16.46%] max-w-none top-[-51.5%] w-[132.92%]"
            />
          </div>

          <div className="max-w-[1440px] mx-auto relative z-10 px-4 sm:px-6 md:px-10 lg:px-8 xl:pl-[72px] xl:pr-4 min-[1440px]:pl-[108px] min-[1440px]:pr-[40px] py-8 sm:py-10 md:py-12 xl:py-0 min-[1440px]:h-[600px] grid grid-cols-1 md:grid-cols-[minmax(0,360px)_1fr] lg:grid-cols-[minmax(0,460px)_1fr] xl:grid-cols-[minmax(0,550px)_1fr] min-[1440px]:grid-cols-[587px_739px] min-[1440px]:justify-between items-center gap-6 sm:gap-8 lg:gap-6 xl:gap-4 min-[1440px]:gap-0">
            <div className="relative z-10 max-w-[587px]">
              <div
                data-gsap="hero-stagger"
                className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-[16px] py-[6px] rounded-[24px]"
              >
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[20px] text-[#2563eb] whitespace-nowrap">
                  Billing Software with Inventory Management
                </span>
              </div>

              <h1
                data-gsap="hero-stagger"
                className="mt-4 sm:mt-[24px] text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] md:text-[32px] md:leading-[40px] lg:text-[42px] lg:leading-[50px] xl:text-[46px] xl:leading-[54px] min-[1440px]:text-[48px] min-[1440px]:leading-[56px] font-bold text-[#171b35]"
              >
                Billing Software with{" "}
                <span className="text-[#2563eb]">Inventory Management</span>
              </h1>

              <p
                data-gsap="hero-stagger"
                className="mt-3 sm:mt-[16px] text-[14px] leading-[22px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085] max-w-[587px]"
              >
                Manage GST billing, inventory and stock from one platform with
                MyOwnBillBook. Track stock in real time, automate inventory
                updates, monitor low-stock levels and manage purchases and sales
                with billing and inventory software built for Indian small
                businesses.
              </p>

              <button
                data-gsap="hero-stagger"
                type="button"
                onClick={handleOpenSignup}
                className="mt-5 sm:mt-[32px] min-[1440px]:mt-[40px] w-full sm:w-[240px] lg:w-[260px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-[#2563eb] hover:bg-[#1d4ed8] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                Sign up for free
              </button>
            </div>

            <div className="relative w-full max-w-[500px] sm:max-w-[620px] md:max-w-none mx-auto md:ml-auto aspect-[739/492] min-[1440px]:w-[739px] min-[1440px]:h-[492px] pointer-events-none">
              <img
                src="/images/inventory-management/hero-inventory-laptop.webp"
                alt="MyOwnBillBook Billing Software with Inventory Management Dashboard"
                width={1536}
                height={1024}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-contain object-center md:object-right"
              />
            </div>
          </div>
        </section>

        {/* 3. WHAT IS BILLING SOFTWARE WITH INVENTORY MANAGEMENT? (2-COL) */}
        <section className="mt-12 sm:mt-16 lg:mt-20 xl:mt-[128px] overflow-x-clip">
          <div className={HOME_CONTAINER}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Copy + 3 Horizontal Cards */}
              <div data-gsap="reveal" className="lg:col-span-6">
                <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-4 py-1.5 rounded-[24px]">
                  <span className="text-[12px] sm:text-[14px] font-semibold text-[#2563eb]">
                    Inventory Management
                  </span>
                </div>
                <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                  What Is Billing Software with Inventory Management?
                </h2>
                <p className="mt-3 text-[14px] leading-[22px] sm:text-[16px] sm:leading-[25px] text-[#667085]">
                  Use the Scan &amp; Record feature to scan, take a photo, or
                  upload any purchase bill. AI fills in party, items, quantity,
                  GST and HSN details. Review and save — your purchase is
                  recorded and stock is updated automatically in MyOwnBillBook.
                </p>

                <div className="mt-6 space-y-[15px] max-w-[497px]">
                  {INVENTORY_PILLARS.map((card) => (
                    <div
                      key={card.id}
                      className="bg-white border border-[#e5e7ef] rounded-[16.5px] px-4 py-4 min-h-[89px] flex items-center gap-4 hover:border-[#2563eb]/45 hover:shadow-[0_8px_20px_rgba(37,99,235,0.07)] transition-all duration-200"
                    >
                      <PillarIcon icon={card.icon} />
                      <div className="min-w-0">
                        <h3 className="text-[18px] leading-[28px] font-semibold text-[#171b35]">
                          {card.title}
                        </h3>
                        <p className="text-[16px] leading-[24px] font-medium text-[#667085]">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Laptop + Stacked Boxes Illustration (Exact Figma node 2028:1966) */}
              <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
                <div className="relative w-full max-w-[620px] aspect-[1536/1024] overflow-hidden">
                  <img
                    src="/images/inventory-management/inventory-boxes-laptop.webp"
                    alt="MyOwnBillBook Billing and Inventory Management with Stock Boxes"
                    width={1536}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    className="absolute h-[110.82%] left-[-1.9%] max-w-none top-[-6.93%] w-[104.07%]"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. WHY IT'S A BETTER FIT FOR SMALL BUSINESSES (2x3 HORIZONTAL ICON CARDS) */}
        <section className="mt-12 sm:mt-16 lg:mt-20 xl:mt-[128px] overflow-x-clip">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="max-w-[920px] mx-auto text-center">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-4 py-1.5 rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold text-[#2563eb]">
                  Powerful Features
                </span>
              </div>
              <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Why Billing Software with Inventory
                <br className="hidden md:inline" /> Management Is a Better Fit for
                Small Businesses
              </h2>
              <p className="mt-2 sm:mt-3 text-[14px] leading-[21px] sm:text-[16px] sm:leading-[25px] text-[#667085] max-w-[680px] mx-auto">
                Using one software for billing and stock makes daily operations
                simpler, faster, and more accurate for small businesses.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-8 sm:mt-10 xl:mt-[48px] grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
            >
              {INVENTORY_WHY_CARDS.map((item, idx) => (
                <div
                  key={item.id}
                  data-gsap="stagger-item"
                  className="bg-white border border-[#e5e7ef] rounded-[16px] px-4 py-4 sm:px-5 sm:py-5 flex items-center gap-4 hover:-translate-y-0.5 hover:border-[#2563eb]/45 hover:shadow-[0_8px_20px_rgba(37,99,235,0.08)] transition-all duration-200"
                >
                  <WhyFitIcon index={idx} />
                  <h3 className="text-[18px] leading-[28px] font-medium text-[#171b35]">
                    {item.title}
                  </h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. FREE & AFFORDABLE PLANS FOR YOUR BUSINESS (DESKTOP / MOBILE TOGGLE) */}
        <section
          id="pricing"
          className="scroll-mt-24 mt-12 sm:mt-16 lg:mt-20 xl:mt-[128px] overflow-x-clip"
        >
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="max-w-[820px] mx-auto text-center">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-4 py-1.5 rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold text-[#2563eb]">
                  Flexible Plans
                </span>
              </div>
              <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Free &amp; Affordable Plans for Your Business
              </h2>
              <p className="mt-3 text-[15px] leading-[24px] sm:text-[18px] sm:leading-[28px] font-medium text-[#667085]">
                Compare MyOwnBillBook inventory management software pricing and
                pick the plan that matches your business size, from a free mobile
                app to multi-user desktop plans with barcode and POS support.
              </p>

              {/* Desktop / Mobile Toggle (Exact Figma icons & sizing) */}
              <div className="mt-8 inline-flex items-center rounded-[8.5px] bg-white border border-[#e5e7ef] overflow-hidden">
                <button
                  type="button"
                  aria-pressed={planTab === "desktop"}
                  onClick={() => setPlanTab("desktop")}
                  className={`w-[156px] sm:w-[188px] h-[48px] inline-flex items-center justify-center gap-2 rounded-[8px] text-[16px] font-semibold transition-colors cursor-pointer ${
                    planTab === "desktop"
                      ? "bg-[#2563eb] text-white"
                      : "bg-white text-[#2563eb] hover:bg-[#eff6ff]/60"
                  }`}
                >
                  <svg viewBox="577 2579 20 19" className="w-5 h-5 fill-current shrink-0" aria-hidden="true">
                    <path d="M595 2579H579C577.897 2579 577 2579.9 577 2581V2592C577 2593.1 577.897 2594 579 2594H586V2596H583V2598H591V2596H588V2594H595C596.103 2594 597 2593.1 597 2592V2581C597 2579.9 596.103 2579 595 2579ZM579 2590V2581H595L595.002 2590H579Z" />
                  </svg>
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  aria-pressed={planTab === "mobile"}
                  onClick={() => setPlanTab("mobile")}
                  className={`w-[156px] sm:w-[188px] h-[48px] inline-flex items-center justify-center gap-2 rounded-[8px] text-[16px] font-semibold transition-colors cursor-pointer ${
                    planTab === "mobile"
                      ? "bg-[#2563eb] text-white"
                      : "bg-white text-[#2563eb] hover:bg-[#eff6ff]/60"
                  }`}
                >
                  <svg viewBox="775 2578 12 20" className="w-3.5 h-5 fill-current shrink-0" aria-hidden="true">
                    <path d="M785.667 2578.67H776.333C775.98 2578.67 775.641 2578.81 775.391 2579.06C775.14 2579.31 775 2579.65 775 2580V2596C775 2596.35 775.14 2596.69 775.391 2596.94C775.641 2597.19 775.98 2597.33 776.333 2597.33H785.667C786.02 2597.33 786.359 2597.19 786.609 2596.94C786.86 2596.69 787 2596.35 787 2596V2580C787 2579.65 786.86 2579.31 786.609 2579.06C786.359 2578.81 786.02 2578.67 785.667 2578.67ZM781.667 2596H780.333V2594.67H781.667V2596ZM776.333 2593.33V2580H785.667V2593.33H776.333Z" />
                  </svg>
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            {activePlans.length === 0 ? (
              <div className="mt-12 sm:mt-16 rounded-[16px] border border-[#e5e7ef] bg-white p-10 text-center">
                <p className="text-[16px] font-medium text-[#667085]">
                  No subscription plans are currently available.
                </p>
              </div>
            ) : (
              <div
                className={`mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 ${
                  activePlans.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
                } gap-6`}
              >
                {activePlans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative bg-white rounded-[16px] p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                    plan.highlight
                      ? "border-2 border-[#2563eb] shadow-[0_12px_28px_rgba(37,99,235,0.12)]"
                      : "border border-[#e5e7ef] hover:border-[#2563eb]/45"
                  }`}
                >
                  {plan.highlight && plan.badge && (
                    plan.badge.toLowerCase() === "most popular" ? (
                      <svg
                        width="140"
                        height="32"
                        viewBox="0 0 140 32"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-label="Most Popular"
                        className="absolute -top-4 left-1/2 -translate-x-1/2 shadow-xs"
                      >
                        <rect width="140" height="32" rx="8" fill="#2563EB" />
                        <path d="M44.9585 11.2727H46.8931L49.484 17.5966H49.5863L52.1772 11.2727H54.1119V20H52.5948V14.0043H52.5138L50.1019 19.9744H48.9684L46.5565 13.9915H46.4755V20H44.9585V11.2727ZM58.6204 20.1278C57.9812 20.1278 57.4272 19.9872 56.9585 19.706C56.4897 19.4247 56.1261 19.0312 55.8675 18.5256C55.6119 18.0199 55.484 17.429 55.484 16.7528C55.484 16.0767 55.6119 15.4844 55.8675 14.9759C56.1261 14.4673 56.4897 14.0724 56.9585 13.7912C57.4272 13.5099 57.9812 13.3693 58.6204 13.3693C59.2596 13.3693 59.8136 13.5099 60.2823 13.7912C60.7511 14.0724 61.1133 14.4673 61.369 14.9759C61.6275 15.4844 61.7567 16.0767 61.7567 16.7528C61.7567 17.429 61.6275 18.0199 61.369 18.5256C61.1133 19.0312 60.7511 19.4247 60.2823 19.706C59.8136 19.9872 59.2596 20.1278 58.6204 20.1278ZM58.6289 18.892C58.9755 18.892 59.2653 18.7969 59.4982 18.6065C59.7312 18.4134 59.9045 18.1548 60.0181 17.831C60.1346 17.5071 60.1928 17.1463 60.1928 16.7486C60.1928 16.348 60.1346 15.9858 60.0181 15.6619C59.9045 15.3352 59.7312 15.0753 59.4982 14.8821C59.2653 14.6889 58.9755 14.5923 58.6289 14.5923C58.2738 14.5923 57.9783 14.6889 57.7425 14.8821C57.5096 15.0753 57.3349 15.3352 57.2184 15.6619C57.1048 15.9858 57.0479 16.348 57.0479 16.7486C57.0479 17.1463 57.1048 17.5071 57.2184 17.831C57.3349 18.1548 57.5096 18.4134 57.7425 18.6065C57.9783 18.7969 58.2738 18.892 58.6289 18.892ZM68.2393 15.1847L66.8331 15.3381C66.7933 15.196 66.7237 15.0625 66.6243 14.9375C66.5277 14.8125 66.397 14.7116 66.2322 14.6349C66.0675 14.5582 65.8658 14.5199 65.6271 14.5199C65.3061 14.5199 65.0362 14.5895 64.8175 14.7287C64.6016 14.8679 64.495 15.0483 64.4979 15.2699C64.495 15.4602 64.5646 15.6151 64.7067 15.7344C64.8516 15.8537 65.0902 15.9517 65.4226 16.0284L66.5391 16.267C67.1584 16.4006 67.6186 16.6122 67.9197 16.902C68.2237 17.1918 68.3771 17.571 68.38 18.0398C68.3771 18.4517 68.2564 18.8153 68.0178 19.1307C67.782 19.4432 67.4538 19.6875 67.0334 19.8636C66.6129 20.0398 66.13 20.1278 65.5845 20.1278C64.7834 20.1278 64.1385 19.9602 63.6499 19.625C63.1612 19.2869 62.87 18.8168 62.7763 18.2145L64.2805 18.0696C64.3487 18.3651 64.4936 18.5881 64.7152 18.7386C64.9368 18.8892 65.2251 18.9645 65.5803 18.9645C65.9467 18.9645 66.2408 18.8892 66.4624 18.7386C66.6868 18.5881 66.799 18.402 66.799 18.1804C66.799 17.9929 66.7266 17.8381 66.5817 17.7159C66.4396 17.5938 66.218 17.5 65.9169 17.4347L64.8004 17.2003C64.1726 17.0696 63.7081 16.8494 63.407 16.5398C63.1058 16.2273 62.9567 15.8324 62.9595 15.3551C62.9567 14.9517 63.0661 14.6023 63.2876 14.3068C63.5121 14.0085 63.8232 13.7784 64.2209 13.6165C64.6214 13.4517 65.0831 13.3693 65.6058 13.3693C66.3729 13.3693 66.9766 13.5327 67.4169 13.8594C67.8601 14.1861 68.1342 14.6278 68.2393 15.1847ZM72.9205 13.4545V14.6477H69.1577V13.4545H72.9205ZM70.0866 11.8864H71.6293V18.0312C71.6293 18.2386 71.6605 18.3977 71.723 18.5085C71.7884 18.6165 71.8736 18.6903 71.9787 18.7301C72.0838 18.7699 72.2003 18.7898 72.3281 18.7898C72.4247 18.7898 72.5128 18.7827 72.5923 18.7685C72.6747 18.7543 72.7372 18.7415 72.7798 18.7301L73.0398 19.9361C72.9574 19.9645 72.8395 19.9957 72.6861 20.0298C72.5355 20.0639 72.3509 20.0838 72.1321 20.0895C71.7457 20.1009 71.3977 20.0426 71.0881 19.9148C70.7784 19.7841 70.5327 19.5824 70.3509 19.3097C70.1719 19.0369 70.0838 18.696 70.0866 18.2869V11.8864ZM77.2553 20V11.2727H80.5281C81.1985 11.2727 81.761 11.3977 82.2156 11.6477C82.6729 11.8977 83.0181 12.2415 83.2511 12.679C83.4869 13.1136 83.6048 13.608 83.6048 14.1619C83.6048 14.7216 83.4869 15.2188 83.2511 15.6534C83.0153 16.0881 82.6673 16.4304 82.207 16.6804C81.7468 16.9276 81.18 17.0511 80.5067 17.0511H78.3377V15.7514H80.2937C80.6857 15.7514 81.0067 15.6832 81.2567 15.5469C81.5067 15.4105 81.6914 15.223 81.8107 14.9844C81.9329 14.7457 81.994 14.4716 81.994 14.1619C81.994 13.8523 81.9329 13.5795 81.8107 13.3438C81.6914 13.108 81.5053 12.9247 81.2525 12.794C81.0025 12.6605 80.68 12.5938 80.2852 12.5938H78.8363V20H77.2553ZM87.6712 20.1278C87.032 20.1278 86.478 19.9872 86.0092 19.706C85.5405 19.4247 85.1768 19.0312 84.9183 18.5256C84.6626 18.0199 84.5348 17.429 84.5348 16.7528C84.5348 16.0767 84.6626 15.4844 84.9183 14.9759C85.1768 14.4673 85.5405 14.0724 86.0092 13.7912C86.478 13.5099 87.032 13.3693 87.6712 13.3693C88.3104 13.3693 88.8643 13.5099 89.3331 13.7912C89.8018 14.0724 90.1641 14.4673 90.4197 14.9759C90.6783 15.4844 90.8075 16.0767 90.8075 16.7528C90.8075 17.429 90.6783 18.0199 90.4197 18.5256C90.1641 19.0312 89.8018 19.4247 89.3331 19.706C88.8643 19.9872 88.3104 20.1278 87.6712 20.1278ZM87.6797 18.892C88.0263 18.892 88.3161 18.7969 88.549 18.6065C88.782 18.4134 88.9553 18.1548 89.0689 17.831C89.1854 17.5071 89.2436 17.1463 89.2436 16.7486C89.2436 16.348 89.1854 15.9858 89.0689 15.6619C88.9553 15.3352 88.782 15.0753 88.549 14.8821C88.3161 14.6889 88.0263 14.5923 87.6797 14.5923C87.3246 14.5923 87.0291 14.6889 86.7933 14.8821C86.5604 15.0753 86.3857 15.3352 86.2692 15.6619C86.1555 15.9858 86.0987 16.348 86.0987 16.7486C86.0987 17.1463 86.1555 17.5071 86.2692 17.831C86.3857 18.1548 86.5604 18.4134 86.7933 18.6065C87.0291 18.7969 87.3246 18.892 87.6797 18.892ZM92.1168 22.4545V13.4545H93.6339V14.5369H93.7234C93.8029 14.3778 93.9151 14.2088 94.06 14.0298C94.2049 13.848 94.4009 13.6932 94.6481 13.5653C94.8952 13.4347 95.2106 13.3693 95.5941 13.3693C96.0998 13.3693 96.5558 13.4986 96.962 13.7571C97.3711 14.0128 97.695 14.392 97.9336 14.8949C98.1751 15.3949 98.2958 16.0085 98.2958 16.7358C98.2958 17.4545 98.1779 18.0653 97.9421 18.5682C97.7063 19.071 97.3853 19.4545 96.979 19.7188C96.5728 19.983 96.1126 20.1151 95.5984 20.1151C95.2234 20.1151 94.9123 20.0526 94.6651 19.9276C94.418 19.8026 94.2191 19.652 94.0685 19.4759C93.9208 19.2969 93.8058 19.1278 93.7234 18.9688H93.6594V22.4545H92.1168ZM93.6296 16.7273C93.6296 17.1506 93.6893 17.5213 93.8086 17.8395C93.9308 18.1577 94.1055 18.4062 94.3327 18.5852C94.5629 18.7614 94.8413 18.8494 95.168 18.8494C95.5089 18.8494 95.7944 18.7585 96.0245 18.5767C96.2546 18.392 96.4279 18.1406 96.5444 17.8224C96.6637 17.5014 96.7234 17.1364 96.7234 16.7273C96.7234 16.321 96.6651 15.9602 96.5487 15.6449C96.4322 15.3295 96.2589 15.0824 96.0288 14.9034C95.7986 14.7244 95.5117 14.6349 95.168 14.6349C94.8384 14.6349 94.5586 14.7216 94.3285 14.8949C94.0984 15.0682 93.9236 15.3111 93.8043 15.6236C93.6879 15.9361 93.6296 16.304 93.6296 16.7273ZM103.789 17.2472V13.4545H105.331V20H103.836V18.8366H103.767C103.62 19.2031 103.377 19.5028 103.039 19.7358C102.703 19.9688 102.29 20.0852 101.799 20.0852C101.37 20.0852 100.99 19.9901 100.661 19.7997C100.334 19.6065 100.078 19.3267 99.8938 18.9602C99.7092 18.5909 99.6168 18.1449 99.6168 17.6222V13.4545H101.159V17.3835C101.159 17.7983 101.273 18.1278 101.5 18.3722C101.728 18.6165 102.026 18.7386 102.395 18.7386C102.623 18.7386 102.843 18.6832 103.056 18.5724C103.269 18.4616 103.444 18.2969 103.58 18.0781C103.719 17.8565 103.789 17.5795 103.789 17.2472ZM108.46 11.2727V20H106.918V11.2727H108.46ZM111.93 20.1321C111.515 20.1321 111.142 20.0582 110.809 19.9105C110.48 19.7599 110.218 19.5384 110.025 19.2457C109.835 18.9531 109.74 18.5923 109.74 18.1634C109.74 17.794 109.808 17.4886 109.944 17.2472C110.081 17.0057 110.267 16.8125 110.502 16.6676C110.738 16.5227 111.004 16.4134 111.299 16.3395C111.598 16.2628 111.906 16.2074 112.224 16.1733C112.608 16.1335 112.919 16.098 113.157 16.0668C113.396 16.0327 113.569 15.9815 113.677 15.9134C113.788 15.8423 113.843 15.733 113.843 15.5852V15.5597C113.843 15.2386 113.748 14.9901 113.558 14.8139C113.368 14.6378 113.093 14.5497 112.735 14.5497C112.358 14.5497 112.058 14.6321 111.836 14.7969C111.618 14.9616 111.47 15.1562 111.393 15.3807L109.953 15.1761C110.066 14.7784 110.254 14.446 110.515 14.179C110.777 13.9091 111.096 13.7074 111.474 13.5739C111.852 13.4375 112.27 13.3693 112.727 13.3693C113.042 13.3693 113.356 13.4062 113.669 13.4801C113.981 13.554 114.267 13.6761 114.525 13.8466C114.784 14.0142 114.991 14.2429 115.147 14.5327C115.306 14.8224 115.386 15.1847 115.386 15.6193V20H113.903V19.1009H113.852C113.758 19.2827 113.626 19.4531 113.456 19.6122C113.288 19.7685 113.076 19.8949 112.821 19.9915C112.568 20.0852 112.271 20.1321 111.93 20.1321ZM112.331 18.9986C112.64 18.9986 112.909 18.9375 113.136 18.8153C113.363 18.6903 113.538 18.5256 113.66 18.321C113.785 18.1165 113.848 17.8935 113.848 17.652V16.8807C113.799 16.9205 113.717 16.9574 113.6 16.9915C113.487 17.0256 113.359 17.0554 113.217 17.081C113.075 17.1065 112.934 17.1293 112.795 17.1491C112.656 17.169 112.535 17.1861 112.433 17.2003C112.203 17.2315 111.997 17.2827 111.815 17.3537C111.633 17.4247 111.49 17.5241 111.385 17.652C111.279 17.777 111.227 17.9389 111.227 18.1378C111.227 18.4219 111.331 18.6364 111.538 18.7812C111.745 18.9261 112.01 18.9986 112.331 18.9986ZM116.937 20V13.4545H118.433V14.5455H118.501C118.62 14.1676 118.825 13.8764 119.115 13.6719C119.407 13.4645 119.741 13.3608 120.116 13.3608C120.201 13.3608 120.297 13.3651 120.402 13.3736C120.51 13.3793 120.599 13.3892 120.67 13.4034V14.8224C120.605 14.7997 120.501 14.7798 120.359 14.7628C120.22 14.7429 120.085 14.733 119.954 14.733C119.673 14.733 119.42 14.794 119.196 14.9162C118.974 15.0355 118.799 15.2017 118.672 15.4148C118.544 15.6278 118.48 15.8736 118.48 16.152V20H116.937Z" fill="white"/>
                        <path d="M23.175 15.925C23.05 15.925 22.9 15.9 22.8 15.825C22.475 15.65 22.075 15.2 22.075 14C22.075 11.5 20.725 10.05 20.725 10.05L20.5 9.8L21.675 8.5L21.875 8.8C21.9 8.825 22.525 9.725 23.5 9.475L23.625 10.125C22.65 10.375 21.95 9.85 21.6 9.475L21.35 9.8C21.775 10.35 22.675 11.8 22.675 14C22.675 14.65 22.8 15.1 23.05 15.225C23.225 15.325 23.5 15.225 23.75 14.975C24.4 14.325 24.875 12.725 24.875 12.725L25.425 12.925C25.4 13 24.9 14.725 24.125 15.475C23.8 15.775 23.475 15.925 23.175 15.925ZM32.825 15.925C32.95 15.925 33.1 15.9 33.2 15.825C33.525 15.65 33.925 15.2 33.925 14C33.925 11.475 35.25 10.05 35.275 10.025L35.5 9.8L34.325 8.5L34.125 8.8C34.1 8.825 33.475 9.725 32.5 9.475L32.375 10.125C33.35 10.375 34.05 9.85 34.4 9.475L34.7 9.8C34.275 10.35 33.375 11.8 33.375 14C33.375 14.65 33.25 15.1 33 15.225C32.825 15.325 32.55 15.225 32.3 14.975C31.65 14.325 31.175 12.725 31.175 12.725L30.625 12.925C30.65 13 31.15 14.725 31.925 15.475C32.2 15.775 32.525 15.925 32.825 15.925ZM27.25 14.225H28.775V20.35H27.25V14.225Z" fill="#F2B200" />
                        <path d="M27.5498 14.2251H28.4498V20.3501H27.5498V14.2251Z" fill="#FFCE31" />
                        <path d="M22.9502 8.5C23.3752 12.35 25.4752 15.425 28.0002 15.425C30.5252 15.425 32.6252 12.35 33.0502 8.5H22.9502Z" fill="#F2B200" />
                        <path d="M23.9248 8.5C24.2748 12.4 25.9748 15.5 27.9998 15.5C30.0248 15.5 31.7248 12.4 32.0748 8.5H23.9248Z" fill="#FFCE31" />
                        <path d="M31.8996 21.5H24.0996C24.0996 21.5 25.8496 19.25 27.9996 19.25C30.1496 19.25 31.8996 21.5 31.8996 21.5Z" fill="#F2B200" />
                        <path d="M30.9754 21.5H25.0254C25.0254 21.5 26.3504 19.2 28.0004 19.2C29.6504 19.2 30.9754 21.5 30.9754 21.5Z" fill="#FFCE31" />
                        <path d="M22.9502 22H33.0502V23.5H22.9502V22Z" fill="#BC845E" />
                        <path d="M24.0996 21.5H31.9246V22H24.0996V21.5Z" fill="#916140" />
                        <path d="M25.5 22.375H30.5V23.125H25.5V22.375Z" fill="#F2B200" />
                        <path d="M22.9502 22H23.4502V23.5H22.9502V22Z" fill="#CE9C7A" />
                        <path d="M32.5498 22H33.0498V23.5H32.5498V22Z" fill="#916140" />
                        <path d="M25.75 22.375H30.25V23.125H25.75V22.375Z" fill="#FFCE31" />
                      </svg>
                    ) : (
                      <span className="absolute -top-4 left-1/2 -translate-x-1/2 min-w-[140px] px-3.5 h-[32px] rounded-[8px] bg-[#2563eb] text-white text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-xs">
                        <svg viewBox="826 2684 16 16" className="w-4 h-4 shrink-0" aria-hidden="true">
                          <path d="M829.175 2691.93C829.05 2691.93 828.9 2691.9 828.8 2691.82C828.475 2691.65 828.075 2691.2 828.075 2690C828.075 2687.5 826.725 2686.05 826.725 2686.05L826.5 2685.8L827.675 2684.5L827.875 2684.8C827.9 2684.83 828.525 2685.73 829.5 2685.48L829.625 2686.12C828.65 2686.38 827.95 2685.85 827.6 2685.48L827.35 2685.8C827.775 2686.35 828.675 2687.8 828.675 2690C828.675 2690.65 828.8 2691.1 829.05 2691.22C829.225 2691.32 829.5 2691.22 829.75 2690.97C830.4 2690.32 830.875 2688.72 830.875 2688.72L831.425 2688.93C831.4 2689 830.9 2690.72 830.125 2691.47C829.8 2691.78 829.475 2691.93 829.175 2691.93ZM838.825 2691.93C838.95 2691.93 839.1 2691.9 839.2 2691.82C839.525 2691.65 839.925 2691.2 839.925 2690C839.925 2687.47 841.25 2686.05 841.275 2686.03L841.5 2685.8L840.325 2684.5L840.125 2684.8C840.1 2684.83 839.475 2685.73 838.5 2685.48L838.375 2686.12C839.35 2686.38 840.05 2685.85 840.4 2685.48L840.7 2685.8C840.275 2686.35 839.375 2687.8 839.375 2690C839.375 2690.65 839.25 2691.1 839 2691.22C838.825 2691.32 838.55 2691.22 838.3 2690.97C837.65 2690.32 837.175 2688.72 837.175 2688.72L836.625 2688.93C836.65 2689 837.15 2690.72 837.925 2691.47C838.2 2691.78 838.525 2691.93 838.825 2691.93ZM833.25 2690.22H834.775V2696.35H833.25V2690.22Z" fill="#F2B200" />
                          <path d="M833.55 2690.23H834.45V2696.35H833.55V2690.23Z" fill="#FFCE31" />
                          <path d="M828.95 2684.5C829.375 2688.35 831.475 2691.43 834 2691.43C836.525 2691.43 838.625 2688.35 839.05 2684.5H828.95Z" fill="#F2B200" />
                          <path d="M829.925 2684.5C830.275 2688.4 831.975 2691.5 834 2691.5C836.025 2691.5 837.725 2688.4 838.075 2684.5H829.925Z" fill="#FFCE31" />
                          <path d="M837.9 2697.5H830.1C830.1 2697.5 831.85 2695.25 834 2695.25C836.15 2695.25 837.9 2697.5 837.9 2697.5Z" fill="#F2B200" />
                          <path d="M836.975 2697.5H831.025C831.025 2697.5 832.35 2695.2 834 2695.2C835.65 2695.2 836.975 2697.5 836.975 2697.5Z" fill="#FFCE31" />
                          <path d="M828.95 2698H839.05V2699.5H828.95V2698Z" fill="#BC845E" />
                          <path d="M830.1 2697.5H837.925V2698H830.1V2697.5Z" fill="#916140" />
                          <path d="M831.5 2698.38H836.5V2699.12H831.5V2698.38Z" fill="#F2B200" />
                          <path d="M828.95 2698H829.45V2699.5H828.95V2698Z" fill="#CE9C7A" />
                          <path d="M838.55 2698H839.05V2699.5H838.55V2698Z" fill="#916140" />
                          <path d="M831.75 2698.38H836.25V2699.12H831.75V2698.38Z" fill="#FFCE31" />
                        </svg>
                        <span>{plan.badge}</span>
                      </span>
                    )
                  )}

                  <div>
                    <div className="flex items-start justify-between gap-2 min-h-[48px]">
                      <h3 className="text-[18px] leading-[24px] font-medium text-[#171b35]">
                        {plan.name}
                      </h3>
                      {!plan.highlight && plan.badge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#eff6ff] border border-[#2563eb]/20 text-[#2563eb] text-[10px] font-semibold uppercase tracking-wide shrink-0">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex items-baseline gap-1.5 flex-wrap">
                      {plan.pricePrefix && (
                        <span className="text-[28px] leading-[36px] font-semibold text-[#171b35]">
                          {plan.pricePrefix}
                        </span>
                      )}
                      <span className="text-[28px] leading-[36px] font-semibold text-[#2563eb]">
                        {plan.price}
                      </span>
                      {plan.period && (
                        <span className="text-[16px] leading-[24px] font-medium text-[#667085]">
                          {plan.period}
                        </span>
                      )}
                    </div>

                    {plan.promoPill && (
                      <div className="mt-4 inline-flex items-center px-3 h-[28px] rounded-[14px] bg-[#0f9d8a]/10 text-[12px] font-medium text-[#171b35] whitespace-nowrap">
                        <span>{plan.promoPill}</span>
                        {plan.promoHighlight && (
                          <span className="text-[#2563eb] mx-0.5 font-semibold">
                            {plan.promoHighlight}
                          </span>
                        )}
                        {plan.promoSuffix && <span>{plan.promoSuffix}</span>}
                      </div>
                    )}

                    <p className="mt-3 text-[14px] leading-[20px] font-medium text-[#667085]">
                      {plan.description}
                    </p>

                    <ul className="mt-6 space-y-3.5">
                      {plan.features.map((feat, fIdx) => (
                        <li
                          key={`${plan.id}-feat-${fIdx}`}
                          className="flex items-center gap-2.5 text-[15px] leading-[22px] font-medium text-[#171b35]"
                        >
                          <svg viewBox="132 2906 20 20" className="w-[19px] h-[19px] shrink-0" aria-hidden="true">
                            <path
                              fillRule="evenodd"
                              clipRule="evenodd"
                              d="M142 2906.83C136.937 2906.83 132.833 2910.94 132.833 2916C132.833 2921.06 136.937 2925.17 142 2925.17C147.062 2925.17 151.166 2921.06 151.166 2916C151.166 2910.94 147.062 2906.83 142 2906.83ZM145.973 2914.45C146.046 2914.37 146.102 2914.27 146.137 2914.16C146.172 2914.06 146.185 2913.95 146.177 2913.84C146.168 2913.72 146.137 2913.62 146.086 2913.52C146.035 2913.42 145.965 2913.33 145.879 2913.26C145.794 2913.19 145.695 2913.14 145.589 2913.1C145.483 2913.07 145.371 2913.06 145.26 2913.07C145.15 2913.08 145.043 2913.12 144.945 2913.17C144.848 2913.22 144.762 2913.3 144.693 2913.38L141.11 2917.68L139.256 2915.83C139.098 2915.68 138.888 2915.59 138.669 2915.59C138.451 2915.6 138.242 2915.68 138.087 2915.84C137.933 2915.99 137.845 2916.2 137.843 2916.42C137.841 2916.64 137.925 2916.85 138.077 2917.01L140.577 2919.51C140.659 2919.59 140.757 2919.65 140.865 2919.69C140.973 2919.74 141.088 2919.75 141.204 2919.75C141.32 2919.74 141.433 2919.71 141.537 2919.66C141.64 2919.61 141.732 2919.54 141.806 2919.45L145.973 2914.45Z"
                              fill="#2563EB"
                            />
                          </svg>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenSignup}
                    className={`mt-8 w-full h-[46px] rounded-[8px] text-[15px] font-semibold transition-colors cursor-pointer ${
                      plan.highlight
                        ? "bg-[#2563eb] hover:bg-[#1d4ed8] text-white"
                        : "bg-white border border-[#2563eb] hover:bg-[#2563eb] text-[#2563eb] hover:text-white"
                    }`}
                  >
                    {plan.cta}
                  </button>
                </div>
              ))}
              </div>
            )}
          </div>
        </section>

        {/* 6. KEY INTEGRATIONS */}
        <section className="mt-12 sm:mt-16 lg:mt-20 xl:mt-[128px] overflow-x-clip">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="max-w-[780px] mx-auto text-center">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-4 py-1.5 rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold text-[#2563eb]">
                  Powerful Features
                </span>
              </div>
              <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Key Integrations of MyOwnBillBook
                <br className="hidden sm:inline" /> Management Software
              </h2>
              <p className="mt-3 text-[15px] leading-[24px] sm:text-[18px] sm:leading-[28px] font-medium text-[#667085] max-w-[680px] mx-auto">
                From creating invoices to tracking payments, MyOwnBillBook helps
                you manage your business effortlessly.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-8 sm:mt-10 xl:mt-[48px] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5"
            >
              {INVENTORY_INTEGRATIONS.map((card) => (
                <div
                  key={card.id}
                  data-gsap="stagger-item"
                  className="bg-white border border-[#e5e7ef] rounded-[16px] px-4 py-6 flex flex-col items-center text-center hover:-translate-y-0.5 hover:border-[#2563eb]/45 hover:shadow-[0_10px_24px_rgba(37,99,235,0.08)] transition-all duration-200"
                >
                  <IntegrationIcon icon={card.icon} />
                  <h3 className="mt-5 text-[16px] leading-[22px] sm:text-[18px] sm:leading-[26px] font-semibold text-[#171b35]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[20px] font-medium text-[#667085]">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. WHO CAN USE INVENTORY MANAGEMENT SOFTWARE? (2x3 PHOTO CARDS) */}
        <section className="mt-12 sm:mt-16 lg:mt-20 xl:mt-[128px] overflow-x-clip">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="max-w-[780px] mx-auto text-center">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-4 py-1.5 rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold text-[#2563eb]">
                  For Every Business
                </span>
              </div>
              <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Who Can Use Inventory Management Software?
              </h2>
              <p className="mt-2 sm:mt-3 text-[14px] leading-[21px] sm:text-[16px] sm:leading-[25px] text-[#667085]">
                Using one software for billing and stock makes daily operations
                simpler, faster, and more accurate for small businesses.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {INVENTORY_USE_CASES.map((item) => (
                <div
                  key={item.id}
                  data-gsap="stagger-item"
                  className="bg-white border border-[#e5e7ef] rounded-[20px] overflow-hidden hover:-translate-y-0.5 hover:border-[#2563eb]/45 hover:shadow-[0_12px_28px_rgba(37,99,235,0.08)] transition-all duration-200"
                >
                  <div className="px-6 pt-5 pb-3.5">
                    <h3 className="text-[22px] leading-[30px] font-semibold text-[#2563eb]">
                      {item.title}
                    </h3>
                  </div>
                  <div className="relative w-full aspect-[16/9] md:aspect-auto md:h-[240px] overflow-hidden bg-[#f4f6fa]">
                    <img
                      src={item.image}
                      alt={item.title}
                      width={1880}
                      height={1253}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <ul className="px-6 py-5 space-y-2.5">
                    {item.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-[16px] leading-[24px] font-medium text-[#171b35]"
                      >
                        <span
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#171b35] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. SECURE YOUR DATA, SECURE YOUR BUSINESS (2-COL WITH 3D SHIELD ORBIT) */}
        <section className="mt-12 sm:mt-16 lg:mt-20 xl:mt-[128px] py-6 sm:py-10 overflow-x-clip">
          <div className={HOME_CONTAINER}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Copy + 3 Horizontal Security Cards */}
              <div data-gsap="reveal" className="lg:col-span-6">
                <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-4 py-1.5 rounded-[24px]">
                  <span className="text-[12px] sm:text-[14px] font-semibold text-[#2563eb]">
                    Enterprise-Grade Security
                  </span>
                </div>
                <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                  Secure Your Data,
                  <br />
                  Secure Your Business
                </h2>
                <p className="mt-3 text-[14px] leading-[22px] sm:text-[16px] text-[#667085]">
                  MyOwnBillBook is the best inventory management software in
                  India due to heightened security and authentication layers.
                </p>

                <div className="mt-6 space-y-[15px] max-w-[497px]">
                  {INVENTORY_SECURITY.map((card) => (
                    <div
                      key={card.id}
                      className="bg-white border border-[#e5e7ef] rounded-[16.5px] px-4 py-4 min-h-[89px] flex items-center gap-4 hover:border-[#2563eb]/45 hover:shadow-[0_8px_20px_rgba(37,99,235,0.07)] transition-all duration-200"
                    >
                      <SecurityIcon icon={card.icon} />
                      <div className="min-w-0">
                        <h3 className="text-[18px] leading-[28px] font-semibold text-[#171b35]">
                          {card.title}
                        </h3>
                        <p className="text-[16px] leading-[24px] font-medium text-[#667085]">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 3D Security Shield Orbit Illustration */}
              <div
                data-gsap="float-slow"
                className="lg:col-span-6 flex items-center justify-center lg:justify-end"
              >
                <img
                  src="/images/inventory-management/security-shield-orbit.webp"
                  alt="Enterprise-Grade Security Shield Protection in MyOwnBillBook"
                  width={1417}
                  height={1110}
                  loading="lazy"
                  decoding="async"
                  className="w-full max-w-[520px] h-auto object-contain"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 9. SMART INVENTORY APP FOR YOUR PHONE (PHONE ON LEFT, EXACT FIGMA ASSET) */}
        <section className="mt-12 sm:mt-16 lg:mt-20 xl:mt-[128px] overflow-x-clip">
          <div className={HOME_CONTAINER}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="md:col-span-5 flex items-center justify-center">
                <img
                  src="/images/inventory-management/mobile-app-phone.webp"
                  alt="MyOwnBillBook Smart Inventory Mobile App"
                  width={1123}
                  height={1401}
                  loading="lazy"
                  decoding="async"
                  className="w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[420px] h-auto object-contain"
                />
              </div>

              <div data-gsap="reveal" className="md:col-span-7">
                <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-4 py-1.5 rounded-[24px]">
                  <span className="text-[12px] sm:text-[14px] font-semibold text-[#2563eb]">
                    MyOwnBillBook
                  </span>
                </div>
                <h2 className="mt-3 sm:mt-5 text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] font-semibold text-[#171b35]">
                  Smart Inventory App
                  <br />
                  for Your Phone
                </h2>
                <p className="mt-3 text-[16px] leading-[24px] sm:text-[18px] sm:leading-[28px] font-medium text-[#667085] max-w-[560px]">
                  Check stock, create GST bills, and get low-stock alerts from
                  your phone, whether you&apos;re at the shop, the godown, or on
                  the way to a supplier meeting. Works offline and syncs
                  automatically once you&apos;re back online.
                </p>

                <div className="mt-8 grid grid-cols-3 gap-6 max-w-[480px]">
                  {INVENTORY_APP_STATS.map((stat) => (
                    <div key={stat.label}>
                      <p className="text-[36px] leading-[44px] font-semibold text-[#171b35] inline-flex items-center gap-1.5 whitespace-nowrap">
                        <span>{stat.value}</span>
                        {stat.label === "App Rating" && (
                          <svg viewBox="944 6954 30 30" className="w-[30px] h-[30px] shrink-0" aria-hidden="true">
                            <path d="M974 6965.6H962.55L959 6954.5L955.45 6965.6H944L953.25 6972.45L949.75 6983.5L959 6976.65L968.25 6983.5L964.7 6972.4L974 6965.6Z" fill="#FFCE31" />
                          </svg>
                        )}
                      </p>
                      <p className="mt-1 text-[18px] leading-[28px] font-semibold text-[#667085]">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={handleOpenSignup}
                    className="w-full sm:w-[288px] h-[48px] rounded-[8px] bg-[#2563eb] hover:bg-[#1d4ed8] text-[16px] font-semibold text-white transition-colors cursor-pointer"
                  >
                    Download Mobile App
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. BOTTOM CTA BANNER */}
        <section className="mt-12 sm:mt-16 lg:mt-20 xl:mt-[128px] bg-[#2563eb] overflow-hidden">
          <div className={HOME_CONTAINER}>
            <div className="py-12 sm:py-16 xl:py-[70px] max-w-[808px] mx-auto text-center flex flex-col items-center">
              <h2 className="text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-white">
                Start Managing Inventory Smarter Today
              </h2>
              <p className="mt-3 sm:mt-4 text-[14px] leading-[22px] sm:text-[16px] sm:leading-[25px] xl:text-[18px] xl:leading-[28px] font-medium text-white/90 max-w-[600px]">
                Join 1.5 Crore+ businesses who trust MyOwnBillBook for their
                inventory management. Get started in minutes, not days.
              </p>
              <button
                type="button"
                onClick={handleOpenSignup}
                className="mt-6 sm:mt-8 w-full sm:w-auto sm:min-w-[240px] xl:min-w-[260px] h-[46px] sm:h-[48px] px-7 rounded-[8px] bg-white text-[15px] sm:text-[16px] font-semibold leading-[24px] flex items-center justify-center shadow-xs hover:bg-white/95 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.18)] active:scale-[0.99] transition-all duration-200 cursor-pointer"
              >
                <span className="text-[#2563eb]">Download MyOwnBillBook</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <HomeFooter
        onOpenSignup={handleOpenSignup}
        onScrollToDownload={handleScrollToTop}
      />

      {isDemoModalOpen && (
        <BookDemoModal
          isOpen={isDemoModalOpen}
          onClose={() => setIsDemoModalOpen(false)}
          lang={lang}
        />
      )}

      {isLoginModalOpen && (
        <LoginPopupModal
          isOpen={isLoginModalOpen}
          initialMode={loginMode}
          onClose={() => setIsLoginModalOpen(false)}
        />
      )}
    </div>
  );
}
