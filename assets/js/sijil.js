/* Sijil pencapaian: lukis sijil (canvas), PDF dan QR. Dikongsi oleh sijil.html, lulus.html dan admin.html.
   Teks pada sijil sentiasa dalam English (keputusan Sir Akmal).
   Ikon atlet: game-icons.net oleh Lorc, Delapouite & penyumbang (CC BY 3.0); baling: Material Symbols (Apache 2.0).
   Fon: Barlow Condensed & Archivo (SIL OFL). */
(function () {
  'use strict';
  var L = 1123, T = 794;   // A4 landskap @ 96 dpi
  var IKON = {
    pecut: 'M169.53 16.344L259.345 88L337 92.28l-1.03 18.657l-161.376-8.906l-118.78-4.905l227.28 68.03l-197.72 246.75l-14.53-17.655l-49.22 96.625l248.69-202.78l51.81 11.592l-38.78 40.594L270.5 329.5l-57.28 84.125L444.843 273.47L328 241.06l100.22-81.718c1.132.46 2.3.898 3.5 1.22c23.324 6.248 49.764-16.835 59.06-51.533c9.298-34.695-2.08-67.874-25.405-74.124s-49.765 16.802-59.063 51.5a95.4 95.4 0 0 0-2.875 16.22z',
    lompat: 'M295.883 20.338c-14.656-.098-30.21 16.152-37.057 29.625c-8.19 16.117-14.16 43.37-5.826 58.734l-13.63 6.483c-5.76-3.823-46.376-13.28-63.386-10.748c-27.583 6.662-52.99 20.944-78.793 33.84l12.165 26.667c23.13-10.42 42.92-28.464 69.89-30.424c21.533-1.566 34.608 11.535 50.786 18.552c-1.066 68.896-16.84 101.175-54.03 160.44c-26.528 16.792-61.213 17.727-94.11 22.693l12.62 28.323c40.826-5.42 80.217-10.064 108.947-26.65c58.103-41.767 85.666-62.308 148.543-92.38c30.3 9.43 41.237 39.108 55.03 61.048l24.163-22.63c-12.5-27.36-44.15-61.68-79.193-84.066c-22.694 7.043-44.088 17.01-64.133 30.01c6.64-24.67 6.65-44.777-1.678-69.448c18.79 6.873 36.892 10.287 54.28 10.137c27.537-20.4 42.684-46.306 62.66-70.066L384 84.564c-16.46 18.927-25.97 37.853-49.404 56.78c-16.322-1.3-32.255-8.444-48.114-16.69l-2.732-7.615c15.41-6.64 30.163-24.084 35.334-38.8c6.553-18.647 1.573-50.056-17.004-56.804a18.4 18.4 0 0 0-6.197-1.098z',
    lari: 'M372.97 24.938c-8.67.168-17.816 3.644-26.69 10.28c-12.618 9.44-24.074 25.203-30.5 44.844c-6.424 19.642-6.48 39.12-1.874 54.157c4.608 15.036 13.375 25.225 24.97 29c11.593 3.772 24.724.72 37.343-8.72c12.618-9.44 24.074-25.234 30.5-44.875c6.424-19.642 6.512-39.12 1.905-54.156c-4.607-15.038-13.404-25.196-25-28.97a32 32 0 0 0-8.938-1.563c-.573-.018-1.14-.01-1.718 0zm-155.69 69.78c-21.696.024-43.394 2.203-65.093 7.094c-24.91 29.824-43.848 60.255-52.875 98.47l37.376 17.812c8.273-30.735 21.485-53.817 43.375-77c22.706-7.844 45.418-6.237 68.125 1.5c-74.24 65.137-51.17 120.676-80.344 226.47c-42.653 17.867-85.098 20.53-123.25-.002L23 415.625c59.418 27.09 125.736 29.818 190.844 0c20.368-43.443 27.214-88.603 25-132.906C295.31 354.663 323.11 398.2 338.78 498.56h57.94c-3.12-14.706-6.21-28.394-9.345-41.218c-22.522-92.133-47.263-139.63-100.22-198.406c9.695-36.13 22.143-59.665 52.44-74.282c11.167 19.767 29.982 36.682 51.092 48.906l97.375 1.563l.47-41.03L402 191.968c-8.05-5.556-14.925-11.73-20.75-18.314c-14.886 9.08-32.024 12.563-48.156 7.313c-18.422-5.997-31.143-21.962-37.063-41.282c-3.482-11.37-4.742-24.05-3.686-37.25c-25.017-4.884-50.047-7.746-75.063-7.72z',
    sepak: 'M290.2 49.04c-15.7.1-32.3 13.83-38 35.81c-6.5 25.15 4.7 47.85 22.1 52.35s38.2-9.9 44.7-35c6.5-25.16-4.6-47.82-22.1-52.33c-2.2-.56-4.4-.84-6.7-.83M89.04 68.3L77.5 87.31c32.4 15.99 63.1 33.49 96.4 46.49c9.5-3.8 18.8-7.8 28-12c-40.2-15.4-76.7-33.69-112.86-53.5m148.06 56.1c-47.8 25.4-97.9 41.6-153.64 61.1l8.08 16.4c51.96-16.1 111.26-32.9 161.16-56c-6.9-5.5-12.1-12.9-15.6-21.5m30.3 34.8c-22.5 10.8-46.8 20.2-71.4 28.7c-20.3 45.6-27.7 94.9-36.8 140.1l-2.1 10.5l-101.02-39.4l-16.03 25.4l130.25 60.7c1-1.4 1.7-2.5 2.9-4.5c3.9-6.7 9.2-16.6 15.2-28.6c11.9-23.8 26.7-55.9 40.4-88.1c13.8-32.1 26.4-64.4 33.9-88.4c1.9-6.1 3.5-11.6 4.7-16.4m-31.9 134.6c-5.5 12.5-11.1 24.8-16.5 36.3c25 37.4 57 79 94.9 109.2l23.3-17.6c-35.8-39.7-72.9-84.3-101.7-127.9M423.9 367a48 48 0 0 0-48 48a48 48 0 0 0 48 48a48 48 0 0 0 48-48a48 48 0 0 0-48-48',
    baling: 'm9.2 23.9l-1.75-1l3-5.2l-1.7-1l-1.5 2.6l-1.75-1l5.15-8.9q-.95-.975-1.425-2.225T8.75 4.6q0-.9.225-1.787T9.7 1.1l1.7 1q-.35.575-.5 1.188t-.15 1.262q0 1.325.65 2.488T13.25 8.9l2.25 1.3q1.55.9 2.275 2.588t.725 3.162q0 .95-.25 1.85t-.7 1.7l-1.75-1q.35-.6.5-1.225T16.45 16q0-.8-.225-1.55t-.725-1.4zM16 9q-.825 0-1.412-.587T14 7t.588-1.412T16 5t1.413.588T18 7t-.587 1.413T16 9m-2.5-5q-.65 0-1.075-.45T12 2.5q0-.65.45-1.075T13.5 1q.65 0 1.075.45T15 2.5q0 .65-.45 1.075T13.5 4',
    raket: 'M256 25.577c-29.75 0-50.618 10.68-64.973 28.623c-12.914 16.144-20.364 38.79-21.74 65.377h173.426c-1.376-26.586-8.826-49.233-21.74-65.377C306.618 36.257 285.75 25.577 256 25.577m-87 112v14h174v-14zm12.443 32l-4.802 30H176v3.994l-12.357 77.167c1.428-.63 3.16-1.226 5.207-1.283q.457-.014.935.012c.85.045 1.748.188 2.694.46c3.733 1.07 5.666 3.31 7.077 5.24c.48.654.894 1.32 1.287 1.993l3.455-21.583h23.69l-.94 14.123c.77-.11 1.58-.17 2.448-.154q.615.01 1.266.066c6.942.61 10.032 4.716 13.134 8.764c.19.248.377.51.565.766l1.568-23.565h21.327v16.658c2.24-1.575 4.94-2.658 8.643-2.658c4.105 0 6.98 1.33 9.357 3.188v-17.188h22.065l1.726 21.443c2.796-3.567 5.923-6.866 12.088-7.408c2.057-.18 3.828.007 5.41.44l-1.166-14.475h23.25l3.41 20.04c.103-.15.194-.303.303-.452c1.41-1.928 3.344-4.17 7.078-5.24c.947-.27 1.845-.414 2.695-.46q.479-.024.935-.01c2.137.06 3.942.705 5.405 1.364c.392.176.757.372 1.125.566L336 200.966v-1.39h-.236l-5.104-30H312.4l5.104 30h-17.336l-2.414-30h-18.06l2.415 30h-16.753v-30h-18v30h-16.933l1.998-30h-18.04l-2 30H194.87l4.804-30h-18.23zm10.543 48h19.2l-2 30h-22.004zm37.24 0h18.13v30H227.23l1.997-30zm36.13 0h18.203l2.413 30h-20.616zm36.26 0h18.95l5.104 30h-21.64l-2.413-30zm-92.542 81.246c-.26.187-.317.13-.615.403c-2.248 2.058-5.392 5.725-8.773 10.486c-6.76 9.522-14.636 23.43-21.718 39.035c-14.166 31.21-24.75 69.83-20.933 93.586c1.633 10.164 4.142 16.383 9.713 22.98c5.046 5.977 13.334 12.386 25.902 20.348c7.703-3.16 13.956-6.07 19.063-8.903c-6.09-7.457-9.938-16.05-12.442-25.98c-7.73-30.66 1.108-71.263 13.133-105.434a314 314 0 0 1 8.914-22.56c-1.638-4.26-3.286-8.186-4.902-11.6c-2.498-5.278-4.953-9.437-6.807-11.856c-.245-.322-.31-.274-.536-.504zm93.852 0c-.226.23-.29.182-.537.504c-1.855 2.42-4.31 6.578-6.808 11.856c-1.616 3.414-3.264 7.34-4.902 11.6a314 314 0 0 1 8.914 22.56c12.025 34.17 20.863 74.775 13.133 105.435c-2.504 9.93-6.35 18.522-12.442 25.98c5.107 2.83 11.36 5.743 19.063 8.903c12.568-7.96 20.856-14.37 25.902-20.347c5.57-6.597 8.08-12.816 9.713-22.98c3.817-23.757-6.767-62.376-20.932-93.586c-7.08-15.605-14.957-29.513-21.717-39.035c-3.38-4.76-6.525-8.428-8.772-10.486c-.297-.274-.353-.216-.614-.403zm-135.95 1.635c-1.903 1.823-4.114 4.144-6.685 7.29c-7.01 8.585-15.662 21.378-23.95 35.925c-16.576 29.093-31.543 65.874-32.223 89.785c-.508 17.885 2.766 27.703 19.418 46.533c10.897-3.552 18.163-7.016 23.65-11.34c-4.07-7.05-6.53-14.81-7.92-23.462c-5.017-31.22 7.342-70.893 22.313-103.88a317 317 0 0 1 9.96-20.047c-.554-3.766-1.154-7.28-1.798-10.41c-.892-4.343-1.857-7.72-2.765-10.392zm178.05 0c-.91 2.672-1.874 6.05-2.766 10.39c-.644 3.132-1.244 6.646-1.797 10.413a318 318 0 0 1 9.96 20.048c14.97 32.987 27.33 72.66 22.313 103.88c-1.39 8.653-3.85 16.412-7.922 23.46c5.488 4.326 12.754 7.79 23.65 11.343c16.653-18.83 19.927-28.647 19.42-46.532c-.68-23.91-15.648-60.692-32.224-89.785c-8.288-14.547-16.94-27.34-23.95-35.924c-2.572-3.148-4.783-5.47-6.685-7.292zm-96.97 9.328c-.153.258-.3.483-.454.746c-5.9 10.077-12.528 24.62-18.217 40.785c-11.378 32.33-18.54 71.73-12.658 95.06c2.516 9.983 5.562 15.958 11.69 22.042c5.55 5.51 14.366 11.172 27.583 18.003c13.217-6.83 22.034-12.493 27.584-18.004c6.127-6.085 9.173-12.06 11.69-22.042c5.882-23.332-1.28-62.73-12.66-95.06c-5.688-16.166-12.315-30.71-18.216-40.786c-.154-.263-.3-.488-.455-.746L256 465.108z',
    catur: 'M60.81 476.91h300v-60h-300zm233.79-347.3l13.94 7.39c31.88-43.62 61.34-31.85 61.34-31.85l-21.62 53l35.64 19l2.87 33l64.42 108.75l-43.55 29.37s-26.82-36.39-39.65-43.66c-10.66-6-41.22-10.25-56.17-12l-67.54-76.91l-12 10.56l37.15 42.31c-.13.18-.25.37-.38.57c-35.78 58.17 23 105.69 68.49 131.78H84.14C93 85 294.6 129.61 294.6 129.61',
    umum: 'M137.273 41c1.41 59.526 16.381 119.035 35.125 167.77c19.69 51.191 44.086 90.988 57.965 104.867l2.637 2.636V343h46v-26.727l2.637-2.636c13.879-13.88 38.275-53.676 57.965-104.867c18.744-48.735 33.715-108.244 35.125-167.77zm-50.605 68.295c-17.97 6.05-32.296 18.214-37.625 30.367c-3.015 6.875-3.48 13.44-.988 20.129c.285.766.62 1.54.996 2.318a119 119 0 0 1 8.504-4.812l6.277-3.215l4.621 5.326c5.137 5.92 9.61 12.37 13.422 19.125c2.573-3.06 5.207-7.864 7.05-14.037c4.491-15.034 4.322-36.95-2.257-55.201m338.664 0c-6.58 18.25-6.748 40.167-2.258 55.201c1.844 6.173 4.478 10.977 7.051 14.037c3.813-6.756 8.285-13.205 13.422-19.125l4.621-5.326l6.277 3.215a119 119 0 0 1 8.504 4.812c.375-.779.71-1.552.996-2.318c2.492-6.689 2.027-13.254-.988-20.129c-5.329-12.153-19.655-24.317-37.625-30.367m-365.975 67.74c-20.251 12.486-34.121 31.475-36.746 47.973c-1.447 9.1.09 17.224 5.323 24.545c1.66 2.324 3.743 4.594 6.304 6.76a116.6 116.6 0 0 1 11.44-14.977l4.72-5.24l6.217 3.33c7.91 4.236 15.262 9.424 21.94 15.252c.973-3.633 1.619-7.892 1.773-12.616c.636-19.438-6.762-45.536-20.97-65.027zm393.286 0c-14.21 19.49-21.607 45.59-20.971 65.027c.154 4.724.8 8.983 1.773 12.616c6.678-5.828 14.03-11.016 21.94-15.252l6.217-3.33l4.72 5.24a116.6 116.6 0 0 1 11.44 14.976c2.56-2.165 4.643-4.435 6.304-6.76c5.233-7.32 6.77-15.444 5.323-24.544c-2.625-16.498-16.495-35.487-36.746-47.973M54.4 259.133c-14.394 18.806-20.496 41.413-17.004 57.748c1.928 9.014 6.298 16.078 13.844 21.078c4.944 3.276 11.48 5.7 19.94 6.645a120.6 120.6 0 0 1 7.101-17.852l3.125-6.338l6.9 1.535c4.095.911 8.133 2.046 12.094 3.377c-.373-3.838-1.309-8.185-2.925-12.82c-6.416-18.396-22.749-40.184-43.075-53.373m403.2 0c-20.326 13.189-36.66 34.977-43.075 53.373c-1.616 4.635-2.552 8.982-2.925 12.82a119 119 0 0 1 12.093-3.377l6.9-1.535l3.126 6.338a120.6 120.6 0 0 1 7.101 17.852c8.46-.944 14.996-3.37 19.94-6.645c7.546-5 11.916-12.065 13.844-21.078c3.492-16.335-2.61-38.942-17.004-57.748M91.5 341.527c-9.285 23.14-9.027 47.85-.709 63.54c4.57 8.619 11.106 14.607 20.268 17.562c4.586 1.479 9.957 2.19 16.185 1.803c-2.135-11.155-2.771-22.97-1.756-34.938l.602-7.074l7.02-1.065a129 129 0 0 1 13.458-1.312c.554-.025 1.107-.04 1.66-.059c-12.419-15.776-33.883-31.43-56.728-38.457m329 0c-22.845 7.027-44.31 22.68-56.729 38.457c.554.019 1.107.034 1.66.059c4.5.206 8.995.637 13.46 1.312l7.02 1.065l.6 7.074c1.016 11.967.38 23.783-1.755 34.938c6.228.386 11.6-.324 16.185-1.803c9.162-2.955 15.699-8.943 20.268-17.563c8.318-15.69 8.576-40.4-.709-63.539M199.729 361c-1.943 7.383-6.045 14.043-11.366 19.363a47 47 0 0 1-3.484 3.125c14.804 3.295 28.659 8.692 40.404 15.46c2.384-5.36 5.376-10.345 9.408-14.534C239.96 378.942 247.51 375 256 375s16.041 3.942 21.309 9.414c4.032 4.19 7.024 9.175 9.408 14.533c11.815-6.808 25.766-12.23 40.67-15.52a48 48 0 0 1-3.739-3.413c-5.227-5.333-9.27-11.852-11.261-19.014zM256 393c-3.434 0-5.635 1.084-8.34 3.895s-5.395 7.52-7.527 13.298c-4.265 11.556-6.343 27-7.156 38.446c-1.07 15.043 3 33.368 12.285 40.06c4.733 3.412 16.743 3.412 21.476 0c9.285-6.692 13.355-25.017 12.285-40.06c-.813-11.446-2.891-26.89-7.156-38.446c-2.132-5.777-4.823-10.488-7.527-13.298c-2.705-2.81-4.906-3.895-8.34-3.895m-103.521 4.979q-2.572-.012-5.127.09c-1.405.055-2.77.281-4.164.39c-.418 27.817 9.816 53.543 24.994 66.644c8.264 7.134 17.586 10.772 28.35 10.157c5.908-.338 12.394-2.03 19.374-5.52c-1.27-7.665-1.377-15.42-.883-22.379c.632-8.89 1.852-19.962 4.479-30.877c-17.16-10.686-42.426-18.395-67.023-18.506zm207.042 0c-24.597.11-49.863 7.82-67.023 18.505c2.627 10.915 3.847 21.987 4.479 30.877c.494 6.958.387 14.714-.883 22.38c6.98 3.49 13.466 5.181 19.375 5.519c10.763.615 20.085-3.023 28.35-10.156c15.177-13.102 25.411-38.828 24.993-66.645c-1.393-.109-2.76-.335-4.164-.39a116 116 0 0 0-5.127-.09',
    laurel: 'M234.7 18.05c-21 .2-38.8 2.5-62 10.2c-4.1 2-8.2 4.1-12.2 6.2c.8 5.26 3.2 10.77 5.5 14.7c-4.9 4.2-9.6 8.4-14.1 12.8c-3.7-5.5-6.6-11.4-8.3-17.4c-14.2 9.2-27.7 19.6-40.1 31.4c1.9 9.5 9.2 18.21 15.2 24.15c-3.7 5.2-7.2 10.4-10.5 15.7c-8.22-7.2-15.12-15.5-19.32-24.65C74.97 108.1 61.92 126 53.08 142.3c5.29 13 19.01 22.7 29.8 28.4c-2 6.1-3.7 12.2-5.1 18.4c-13.5-6.4-26.3-15.7-34.5-26.6c-8.7 20.1-14.7 40.7-18.2 61.4c9.63 15.5 30.57 22.9 46 25.9q.15 9.6.9 19.2c-17.79-2.7-37.26-9.6-49.9-20.4c-1.6 22.3-.5 44.5 3.4 66.2c15.25 13.7 41.14 15.3 58.6 13.7c2 6.1 4.1 12.2 6.5 18.1c-18.61 4.5-43.29 1.1-59.3-6.2c6.6 23.7 16.4 46.4 29.2 67.4c19.33 8.6 44.52 3.6 61.72-2.5c3.7 5.3 7.6 10.5 11.6 15.5c-17.8 9.5-39.9 11.5-57.52 10.1c12.3 16.3 26.62 31.2 42.72 44.4c4.9 1.1 10.5 1.1 16.7.3c11.7-1.7 25.2-7 37.9-14.7c16.7 13.5 34.9 24.7 54.1 33.1l7.5-17.2c-16-6.9-31.3-16.2-45.6-27.3c13.3-10.9 24.3-24 30.2-36.5c4.7-9.7 6.3-18.4 4.5-26.3c-10.7-5.7-20.6-12.5-29.5-20.3c-7.8 20.8-26.4 36.1-43.5 46c-4-4.9-7.9-9.9-11.6-15c16.8-9.8 39.9-27.5 39.1-47.1c-8.9-10.3-16.6-21.8-22.9-34.1c-12 14-30.7 22.5-46.5 26.7c-2.4-5.8-4.6-11.6-6.6-17.6c16.8-5.2 37.9-13 44.1-29.7c-4.3-11.5-7.5-23.6-9.7-36c-13.8 8.4-32 11.1-46.32 10.9c-.6-6.2-1-12.4-1.2-18.7c15.52-.6 33.92-2.5 44.92-14.3c-.8-12.6-.5-25.5.9-38.5c-13.4 2.8-29 .3-40.42-3.2c1.3-6 2.9-12.1 4.8-18.1c12.82 3.2 27.12 6.7 38.82.8c2.7-13.6 6.7-27.3 12-40.8c-9.9-1.8-20.2-6.3-27.7-10.7c3.3-5.3 6.8-10.5 10.5-15.7c8.1 4.2 16.3 8.8 25.2 8.4c5.7-11.6 12.3-22.65 19.5-32.75c-5.1-2.7-10-6.4-14.4-10.6c4.4-4.3 9.1-8.5 13.9-12.7c3.8 3.54 8 6.18 12.3 8.2c15.9-18.6 35.9-36.23 49-53.8zm38.4 0c15.4 20.75 33.8 35.63 48.9 53.7c4.6-1.76 9.1-5.23 12.3-8.1c4.9 4.2 9.5 8.4 13.9 12.7c-4.4 4.2-9.2 7.9-14.4 10.6c7.3 10.1 13.9 21.05 19.6 32.65c9-.1 18.4-4.4 25.2-8.4c3.7 5.2 7.2 10.4 10.4 15.7c-8.8 5.9-18.2 9.6-27.6 10.7c5.3 13.5 9.3 27.2 12 40.8c12.3 5.4 27.3 2.7 38.7-.8c1.9 6 3.5 12.1 4.9 18.1c-14.2 3.4-27.3 6.2-40.4 3.3c1.4 12.9 1.6 25.8.8 38.5c11.4 12.3 30.2 14.4 44.9 14.2c-.2 6.3-.5 12.5-1.2 18.7c-17.1-.5-32.8-2.5-46.3-10.9c-2.1 12.4-5.3 24.5-9.6 36.1c8.2 17.4 27.8 25.3 44.1 29.6c-2 6-4.2 11.8-6.6 17.6c-18.5-5.6-34.9-13-46.6-26.7c-6.3 12.4-13.9 23.8-22.9 34.1c1.5 22.4 22.4 37.8 39.2 47.1c-3.7 5.1-7.6 10.1-11.6 15c-19-11.8-36.6-25.8-43.5-46c-9 7.8-18.8 14.6-29.6 20.3c-1.8 7.9-.1 16.6 4.5 26.3c6 12.5 17 25.6 30.3 36.5c-14.3 11.1-29.6 20.4-45.6 27.3l7.4 17.2c19.3-8.4 37.4-19.6 54.1-33.2c12.7 7.8 26.2 13.1 38 14.8c6.2.8 11.8.8 16.7-.3c16.1-13.2 30.4-28.1 42.7-44.4c-18 1.7-37.9-2.3-56.5-9.7c-.3-.1-.7-.3-1.1-.4c4.1-5 7.9-10.2 11.7-15.5c18.2 7.8 43.7 11.7 61.6 2.5c12.8-21 22.6-43.7 29.2-67.4c-.4.2-.8.4-1.2.5c-20.5 6.4-40.1 7.6-58.1 5.7c2.4-5.9 4.5-12 6.5-18c19.1 1.7 45.2.1 58.6-13.8c3.9-21.7 5.1-43.9 3.4-66.2c-14.4 10.7-34.9 17.9-49.9 20.4c.5-6.4.9-12.8 1-19.2c16.8-4.8 37.9-10 45.9-25.9c-3.5-20.7-9.5-41.3-18.2-61.4c-9.4 11.6-23.1 21-34.4 26.5c-1.5-6.1-3.2-12.2-5.2-18.3c12-7.4 25.1-15.3 29.9-28.4c-10.1-18.7-22.2-35.8-35.9-51.05c-4.2 9.05-11.1 17.45-19.2 24.65c-3.3-5.3-6.8-10.5-10.6-15.7c6.2-7.17 14.2-14.71 15.2-24.15c-12.4-11.8-25.8-22.2-40-31.4c-1.8 6-4.7 11.9-8.3 17.4c-4.5-4.4-9.2-8.6-14.1-12.8c2.7-4.82 4.7-9.62 5.4-14.7c-4-2.1-8.1-4.2-12.2-6.2c-24.7-8.2-43.3-10.3-66.2-10.2',
    obor: 'M476.72 51.375c-5.28 30.185-124.992 107.9-82.47 16.875c-80.216 45.38-107.557 23.42-78.53-5.656c-54.825 2.8-62.753 88.173-55.345 112.406l17.438 19.125c-2.14-31.218.404-48.445 19.5-71.47c13.764 20.614 18.495 33.702 52.062 6.97c-9.393 53.52 54.61 18.747 88.75 10.938c-15.248 14.048-35.153 32.723-38.875 55.468c-1.24 7.587 6.208 17.925 14.125 25.626c-9.443 2.236-41.474 8.91-38.563 26.22c2.912 17.31 12.14 11.885 3.5 15.28c-12.403 2.766-21.156 5.58-39.593-2.187l18.874 20.717c28.39 14.79 73.904 7.306 83.594-14.875c-14.778-1.22-27.125-4.674-33-11.53c44.022-8.34 66.764-39.243 85.78-75.032c-33.638 18.95-42.158 17.784-56 16.313c35.514-14.365 46.876-108.943 38.75-145.188zM246.874 186.063l-56.78 70.125l79.186 86.906l75.095-50l-97.5-107.03zm-62.344 90.125L21.657 467.625l21.438 23.53l205.75-144.374l-64.313-70.592z'
  };
  var RUMAH = {
    BIRU: ['Blue House · Sapphire', '#1E5BD8', '#0B2E7A', 'sapphire'], KUNING: ['Yellow House · Topaz', '#F0B000', '#A86A00', 'topaz'],
    MERAH: ['Red House · Ruby', '#C8143C', '#6E0A1E', 'ruby'], HIJAU: ['Green House · Emerald', '#0E9F63', '#064E33', 'emerald']
  };
  var LOGAM = { 1: ['#FFF0AE', '#F2BC2B', '#B87406'], 2: ['#FFFFFF', '#C4CCD6', '#77828F'], 3: ['#FFD9B5', '#DA8D50', '#8A4518'], 4: ['#BFE4FF', '#3D9BE6', '#0F559B'] };
  var TEMPAT = { 1: 'First Place', 2: 'Second Place', 3: 'Third Place', 4: 'Fourth Place' };
  // Nama acara BM → English (corak pertama yang sepadan). Selainnya: nama asal.
  var ACARA = [[/BOLA JARING/, 'Netball'], [/BOLA SEPAK/, 'Football'], [/BOLA BALING/, 'Handball'], [/BOLA TAMPAR/, 'Volleyball'], [/BOLA KERANJANG/, 'Basketball'],
    [/LOMPAT JAUH/, 'Long Jump'], [/LOMPAT TINGGI/, 'High Jump'], [/LOMPAT KIJANG/, 'Triple Jump'], [/LONTAR PELURU/, 'Shot Put'], [/REJAM LEMBING/, 'Javelin'],
    [/LEMPAR CAKERA/, 'Discus'], [/TARIK TALI/, 'Tug of War'], [/SUKANEKA/, 'Telematch'], [/SEPAK TAKRAW/, 'Sepak Takraw'], [/CATUR/, 'Chess'], [/PING ?PONG/, 'Table Tennis'], [/MERENTAS DESA/, 'Cross Country']];

  function kapital(s) {
    return String(s || '').toLowerCase().replace(/(^|[\s\-'’(@.])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function namaOrang(s) {
    return kapital(s).replace(/ (Bin|Binti|Bt\.?|B\.|A\/L|A\/P)(?= )/gi, function (m) { return m.toLowerCase(); });
  }
  function namaAcara(s) {
    var asal = String(s.acara || '').trim(), u = asal.toUpperCase(), m, n;
    if ((m = /(\d+)\s*[X×]\s*(\d+)\s*M/.exec(u))) n = m[1] + ' × ' + m[2] + ' Metres Relay';
    else if ((m = /^(?:LARI\s+)?(\d+)\s*M(?:ETER)?\b/.exec(u))) n = m[1] + ' Metres' + (/PAGAR/.test(u) ? ' Hurdles' : '');
    else { n = ACARA.filter(function (x) { return x[0].test(u); })[0]; n = n ? n[1] : (asal === u ? kapital(asal) : asal); }
    if (s.bukanMurid) return ({ L: 'Men’s ', P: 'Women’s ' }[s.jantina] || '') + n + ' · Parents & Teachers';
    return ({ L: 'Boys’ ', P: 'Girls’ ', C: 'Mixed ' }[s.jantina] || '') + n;
  }
  function kategori(k) {
    var l = String(k || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x && x !== 'TERBUKA'; });
    return l.length ? 'Category ' + l.join(' & ') : 'Open';
  }
  function tarikh(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? +m[3] + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m[2] - 1] + ' ' + m[1] : '';
  }
  function gambarAcara(s) {
    var u = String(s.acara || '').toUpperCase(), m;
    if (/LOMPAT/.test(u)) return 'lompat';
    if (/FUTSAL|SEPAK|TAKRAW/.test(u)) return 'sepak';
    if (/JARING|BALING|TAMPAR|KERANJANG|DODGEBALL|LONTAR|REJAM|LEMPAR|NETBALL|HANDBALL/.test(u)) return 'baling';
    if (/BADMINTON/.test(u)) return 'raket';
    if (/CATUR|CHESS/.test(u)) return 'catur';
    if (/\d\s*[X×]\s*\d/.test(u)) return 'lari';
    if ((m = /(\d+)\s*M(?:ETER)?\b/.exec(u))) return +m[1] <= 100 ? 'pecut' : 'lari';
    return /LARI|DESA/.test(u) ? 'lari' : 'umum';
  }
  function url(t) {
    var asas = ((window.SUKAN_CONFIG || {}).URL_AWAM || location.href.replace(/[^/]*$/, '')).replace(/[#?].*$/, '').replace(/\/?$/, '/');
    return asas + 'sijil?s=' + t;
  }

  // ---------- Fon & imej ----------
  var sedia = null, IMEJ = {};
  function muatImej(k, src) {
    return new Promise(function (ok, gagal) {
      var i = new Image();
      i.onload = function () { IMEJ[k] = i; ok(); };
      i.onerror = function () { gagal(new Error('Gambar sijil gagal dimuatkan. Cuba lagi.')); };
      i.src = src;
    });
  }
  function siap() {
    if (sedia) return sedia;
    var fon = [['Sijil BC', 'barlow-condensed-latin-600-normal', '600', 'normal'], ['Sijil BC', 'barlow-condensed-latin-800-italic', '800', 'italic'],
      ['Sijil Arc', 'archivo-latin-wght-normal', '100 900', 'normal'], ['Sijil Arc', 'archivo-latin-wght-italic', '100 900', 'italic']].map(function (f) {
      var x = new FontFace(f[0], 'url(assets/fonts/' + f[1] + '.woff2)', { weight: f[2], style: f[3] });
      return x.load().then(function () { document.fonts.add(x); });
    });
    var imej = [muatImej('logo', 'assets/img/logo-sekolah-tinta.png')].concat(Object.keys(RUMAH).map(function (r) { return muatImej(r, 'assets/img/' + RUMAH[r][3] + '.svg'); }));
    sedia = Promise.all(fon.concat(imej)).catch(function (e) { sedia = null; throw e; });
    return sedia;
  }

  // ---------- Lukis ----------
  function kecerunan(c, x0, y0, x1, y1, w) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    w.forEach(function (x) { g.addColorStop(x[0], x[1]); });
    return g;
  }
  function poli(c, t) { c.beginPath(); t.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); }
  function tulis(c, s, x, y, fon, warna, had) {
    // had: lebar maksimum; saiz fon dikecilkan supaya muat (bukan untuk nama orang: guna pecah)
    c.fillStyle = warna; c.font = fon;
    if (had) {
      var w = c.measureText(s).width;
      if (w > had) c.font = fon.replace(/(\d+(?:\.\d+)?)px/, function (m, n) { return Math.floor(n * had / w * 10) / 10 + 'px'; });
    }
    c.fillText(s, x, y);
  }
  /* Nama orang TIDAK dikecilkan (keputusan Sir Akmal): pecah kepada baris baharu. Utamakan pecahan sebelum BIN/BINTI/A/L/A/P. */
  function pecah(c, teks, fon, had) {
    c.font = fon;
    var muat = function (t) { return c.measureText(t).width <= had; }, p = teks.trim().split(/\s+/);
    if (muat(p.join(' '))) return [p.join(' ')];
    for (var i = 1; i < p.length; i++) {
      var a = p.slice(0, i).join(' '), b = p.slice(i).join(' ');
      if (/^(BIN|BINTI|BINTE|BT|A\/L|A\/P|ANAK)$/i.test(p[i]) && muat(a) && muat(b)) return [a, b];
    }
    return p.reduce(function (l, w) {
      var u = l.length ? l[l.length - 1] + ' ' + w : w;
      if (l.length && muat(u)) l[l.length - 1] = u; else l.push(w);
      return l;
    }, []);
  }
  function lukis(canvas, s, pelulus, skala) {
    var n = LOGAM[s.kedudukan] ? s.kedudukan : 4, m = LOGAM[n], r = RUMAH[s.rumah] || RUMAH.BIRU, c = canvas.getContext('2d');
    var GELAP = '#0B1838', KELABU = '#56617A', BC = '"Sijil BC"', ARC = '"Sijil Arc"';
    canvas.width = Math.round(L * skala); canvas.height = Math.round(T * skala);
    c.setTransform(skala, 0, 0, skala, 0, 0);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillStyle = '#fff'; c.fillRect(0, 0, L, T);

    // Panel kiri: jalur logam & rumah, latar biru gelap, trek
    poli(c, [[520, 0], [566, 0], [426, T], [380, T]]); c.fillStyle = kecerunan(c, 520, 0, 420, T, [[0, m[1]], [0.4, m[1]], [1, m[2]]]); c.fill();
    poli(c, [[576, 0], [588, 0], [448, T], [436, T]]); c.fillStyle = r[1]; c.fill();
    c.save();
    poli(c, [[0, 0], [520, 0], [380, T], [0, T]]); c.clip();
    c.fillStyle = kecerunan(c, 0, 0, 520, T, [[0, '#1C3A82'], [0.6, GELAP], [1, GELAP]]); c.fillRect(0, 0, 520, T);
    c.fillStyle = m[1]; c.globalAlpha = 0.5;
    for (var b = 0; b < 9; b++) for (var k = 0; k < 16 - b; k++) { c.beginPath(); c.arc(14 + k * 17 + (b % 2) * 8, 14 + b * 16, Math.max(0.8, 4.6 - (k + b) * 0.24), 0, 7); c.fill(); }
    c.globalAlpha = 1;
    c.fillStyle = kecerunan(c, 0, 575, 0, T, [[0, '#7C2320'], [1, '#C5432F']]); c.fillRect(0, 575, 520, T - 575);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.5;
    for (var i = 0; i < 9; i++) { c.beginPath(); c.moveTo(330 + i * 9, 575); c.lineTo(-420 + i * 190, T); c.stroke(); }
    c.fillStyle = '#fff'; c.fillRect(0, 573, 520, 4);
    [[20, 210, 190], [-10, 262, 150], [30, 330, 120], [-20, 392, 160], [10, 455, 110]].forEach(function (x, j) {
      c.fillStyle = kecerunan(c, x[0], 0, x[0] + x[2], 0, [[0, 'rgba(255,255,255,0)'], [1, m[1]]]); c.fillRect(x[0], x[1], x[2], j % 2 ? 5 : 9);
    });
    c.restore();

    // Aksi atlet ikut acara, dengan bayang gerakan
    var jenis = gambarAcara(s), pos = { pecut: [48, 178, 0.8], lompat: [28, 205, 0.86], lari: [28, 178, 0.82], sepak: [14, 178, 0.86], baling: [44, 176, 17], raket: [50, 190, 0.72], catur: [50, 180, 0.74], umum: [42, 176, 0.76] }[jenis];
    var badan = new Path2D(IKON[jenis]), kotak = jenis === 'baling' ? 24 : 512;
    var lapis = function (dx, dy, isi, alfa) {
      c.save(); c.translate(pos[0] + dx, pos[1] + dy); c.scale(pos[2], pos[2]); c.globalAlpha = alfa; c.fillStyle = isi; c.fill(badan); c.restore();
    };
    if (jenis !== 'umum' && jenis !== 'catur') { lapis(-54, 0, m[1], 0.13); lapis(-27, 0, m[1], 0.25); }
    lapis(5, 6, '#050B1C', 1);
    lapis(0, 0, kecerunan(c, kotak * 0.23, kotak * 0.04, kotak * 0.74, kotak, [[0, m[0]], [0.5, m[1]], [1, m[2]]]), 1);

    // Kepala: lambang sukan umum, nama kejohanan, logo sekolah
    c.save(); c.translate(588, 50); c.scale(82 / 512, 82 / 512);
    c.fillStyle = GELAP; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill();
    c.strokeStyle = m[1]; c.lineWidth = 10; c.beginPath(); c.arc(256, 256, 232, 0, 7); c.stroke();
    c.save(); c.translate(51, 56); c.scale(0.8, 0.8); c.fillStyle = m[1]; c.fill(new Path2D(IKON.laurel)); c.restore();
    c.translate(146, 120); c.scale(0.43, 0.43); c.fillStyle = '#fff'; c.fill(new Path2D(IKON.obor)); c.restore();
    tulis(c, 'Sports Day 2027', 684, 86, '600 25px ' + BC, GELAP);
    tulis(c, ['The 4 Jewels', tarikh(s.tarikh)].filter(Boolean).join(', '), 684, 109, '600 19px ' + BC, KELABU, 200);
    c.drawImage(IMEJ.logo, 893, 40, 178, 96);

    // Isi
    tulis(c, 'CERTIFICATE', 576, 204, 'italic 800 70px ' + BC, GELAP);
    c.font = 'italic 800 36px ' + BC; var x = 574;
    'OF ACHIEVEMENT'.split('').forEach(function (h) { c.fillText(h, x, 242); x += c.measureText(h).width + 5; });
    // Nama dua baris: isi di bawahnya turun sedikit (dy mengecil supaya ruang tandatangan kekal)
    var FN = 'italic 800 46px ' + BC, bn = pecah(c, namaOrang(s.nama), FN, 508), dua = bn.length > 1;
    if (bn.length > 2) {   // luar biasa panjang (lebih kurang 58 aksara ke atas): dua baris paling seimbang, saiz sama
      var pk = bn.join(' ').split(' '), lebar = function (b) { return Math.max(c.measureText(b[0]).width, c.measureText(b[1]).width); };
      bn = pk.slice(1).map(function (w, i) { return [pk.slice(0, i + 1).join(' '), pk.slice(i + 1).join(' ')]; }).sort(function (a, b) { return lebar(a) - lebar(b); })[0];
      FN = FN.replace('46px', Math.min(46, Math.floor(460 * 508 / lebar(bn)) / 10) + 'px');
    }
    var dy = function (n) { return dua ? n : 0; };
    tulis(c, 'This is to certify that', 560, 276 - dy(5), '400 17px ' + ARC, KELABU);
    if (dua) { tulis(c, bn[0], 556, 317, FN, GELAP, 508); tulis(c, bn[1], 548, 361, FN, GELAP, 512); }
    else tulis(c, bn[0], 553, 328, FN, GELAP, 508);
    c.drawImage(IMEJ[s.rumah] || IMEJ.BIRU, 542 - dy(4), 350 + dy(25), 27, 27);
    tulis(c, [kapital(s.kelas), r[0]].filter(Boolean).join(', '), 578 - dy(4), 369 + dy(25), '600 17px ' + ARC, GELAP, 300);
    tulis(c, 'has been awarded', 533 - dy(2), 416 + dy(16), '400 17px ' + ARC, KELABU);
    c.font = 'italic 800 50px ' + BC;
    var tp = TEMPAT[n].toUpperCase(), lb = c.measureText(tp).width + 62;
    c.save(); c.translate(-dy(2), dy(12));
    poli(c, [[531, 432], [514 + lb, 432], [497 + lb, 508], [514, 508]]); c.fillStyle = GELAP; c.fill();
    tulis(c, tp, 543, 487, 'italic 800 50px ' + BC, m[1]);
    tulis(c, namaAcara(s), 512, 553, '600 28px ' + BC, GELAP, 385);
    tulis(c, kategori(s.kategori), 512, 578, '600 21px ' + BC, KELABU);
    c.restore();

    // Pingat
    c.save(); c.translate(1010, 498 + dy(14));
    poli(c, [[-62, -130], [-16, -130], [22, -40], [-20, -34]]); c.fillStyle = r[2]; c.fill();
    poli(c, [[62, -130], [16, -130], [-22, -40], [20, -34]]); c.fillStyle = r[1]; c.fill();
    c.fillStyle = kecerunan(c, -60, -80, 40, 80, [[0, m[0]], [0.45, m[1]], [1, m[2]]]); c.beginPath(); c.arc(0, 0, 80, 0, 7); c.fill();
    c.strokeStyle = m[2]; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 66, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 61, 0, 7); c.stroke();
    c.textAlign = 'center'; tulis(c, String(n), -4, 37, 'italic 800 108px ' + BC, GELAP); c.restore();

    // Tandatangan: hanya jika dihantar oleh pelayan (sijil yang diluluskan)
    var FP = '700 12.5px ' + ARC, pl = [['PRINCIPAL', 'Principal', 492], ['PENYELARAS', 'Sports Coordinator', 725]].map(function (p) {
      var o = (s.oleh || pelulus || {})[p[0]] || {};
      return p.concat([o, pecah(c, String(o.nama || '').toUpperCase(), FP, 211)]);
    });
    // Nama panjang: garisan & tandatangan kedua-dua pelulus naik bersama; jawatan kekal sebaris
    var naik = 15 * (Math.max(pl[0][4].length, pl[1][4].length) - 1);
    pl.forEach(function (p) {
      var o = p[3];
      if (o.ttd) {
        c.save(); c.translate(p[2] + 8, 646 - naik); c.scale(0.47, 0.47); c.strokeStyle = '#12235A'; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round';
        c.stroke(new Path2D(o.ttd)); c.restore();
      }
      c.fillStyle = GELAP; c.fillRect(p[2], 710 - naik, 211, 1.5);
      p[4].forEach(function (b, i) { tulis(c, b, p[2], 732 - naik + i * 15, FP, GELAP, 211); });
      tulis(c, p[1], p[2], 751, '400 13px ' + ARC, KELABU);
    });
    // QR → halaman pengesahan
    if (s.t && window.qrcode) {
      var q = window.qrcode(0, 'M'); q.addData(url(s.t)); q.make();
      var bil = q.getModuleCount(), z = 86 / bil;
      c.fillStyle = '#000';
      for (var qy = 0; qy < bil; qy++) for (var qx = 0; qx < bil; qx++) if (q.isDark(qy, qx)) c.fillRect(972 + qx * z, 636 + qy * z, z + 0.15, z + 0.15);
    }
    c.textAlign = 'center';
    tulis(c, 'Scan to verify', 1015, 737, '400 12px ' + ARC, KELABU);
    tulis(c, s.kod, 1015, 753, '400 12px ' + ARC, KELABU);
    c.textAlign = 'left';
    if (!s.bukanMurid && !s.tiadaPajsk) tulis(c, '* This achievement can be claimed for PAJSK.', 492, 777, 'italic 400 12px ' + ARC, KELABU);   // PAJSK: Tahun 4 hingga Tingkatan 4 sahaja
    return canvas;
  }

  // ---------- PDF (satu JPEG setiap muka surat, A4 landskap) ----------
  function bait(teks) { var a = new Uint8Array(teks.length); for (var i = 0; i < teks.length; i++) a[i] = teks.charCodeAt(i) & 255; return a; }
  function keJPEG(canvas) {
    return new Promise(function (ok, gagal) {
      canvas.toBlob(function (b) {
        if (!b) { gagal(new Error('Sijil gagal dijana pada peranti ini.')); return; }
        var f = new FileReader(); f.onload = function () { ok(new Uint8Array(f.result)); }; f.onerror = function () { gagal(f.error); }; f.readAsArrayBuffer(b);
      }, 'image/jpeg', 0.92);
    });
  }
  function binaPDF(halaman, w, h) {
    var bah = [], saiz = 0, xref = [], tambah = function (x) { if (typeof x === 'string') x = bait(x); bah.push(x); saiz += x.length; };
    var obj = function (no, isi, strim) { xref[no] = saiz; tambah(no + ' 0 obj\n' + isi); if (strim) { tambah('\nstream\n'); tambah(strim); tambah('\nendstream'); } tambah('\nendobj\n'); };
    tambah('%PDF-1.4\n');
    obj(1, '<</Type/Catalog/Pages 2 0 R>>');
    obj(2, '<</Type/Pages/Count ' + halaman.length + '/Kids[' + halaman.map(function (x, i) { return (3 + i * 3) + ' 0 R'; }).join(' ') + ']>>');
    halaman.forEach(function (j, i) {
      var a = 3 + i * 3, isi = bait('q 841.89 0 0 595.28 0 0 cm /I Do Q');
      obj(a, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</I ' + (a + 2) + ' 0 R>>>>/Contents ' + (a + 1) + ' 0 R>>');
      obj(a + 1, '<</Length ' + isi.length + '>>', isi);
      obj(a + 2, '<</Type/XObject/Subtype/Image/Width ' + w + '/Height ' + h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + j.length + '>>', j);
    });
    var mula = saiz;
    tambah('xref\n0 ' + xref.length + '\n0000000000 65535 f \n' + xref.slice(1).map(function (x) { return ('000000000' + x).slice(-10) + ' 00000 n \n'; }).join('') +
      'trailer\n<</Size ' + xref.length + '/Root 1 0 R>>\nstartxref\n' + mula + '\n%%EOF');
    return new Blob(bah, { type: 'application/pdf' });
  }
  /* senarai sijil → Blob PDF. maju(i, jumlah) pilihan. */
  function pdf(senarai, pelulus, maju) {
    var skala = senarai.length > 10 ? 1.6 : 2.4, cv = document.createElement('canvas'), hal = [];
    return siap().then(function () {
      return senarai.reduce(function (p, s, i) {
        return p.then(function () { if (maju) maju(i + 1, senarai.length); lukis(cv, s, pelulus, skala); return keJPEG(cv); }).then(function (j) { hal.push(j); });
      }, Promise.resolve());
    }).then(function () { return binaPDF(hal, cv.width, cv.height); });
  }
  function simpan(blob, nama) {
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), fail = null;
    try { fail = new File([blob], nama, { type: blob.type }); } catch (e) { fail = null; }
    if (ios && fail && navigator.canShare && navigator.canShare({ files: [fail] })) {   // iPhone: helaian "Simpan ke Fail / Cetak"
      return navigator.share({ files: [fail] }).catch(function (e) { if (e.name !== 'AbortError') muatTurun(blob, nama); });
    }
    muatTurun(blob, nama);
    return Promise.resolve();
  }
  function muatTurun(blob, nama) {
    var u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = nama; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  function namaFail(s) { return ('Sijil ' + s.kod.replace('/', '-') + ' ' + namaOrang(s.nama).replace(/[^A-Za-z0-9 ]+/g, ' ')).replace(/\s+/g, ' ').trim() + '.pdf'; }

  /* Tera besar menyerong merentasi sijil: pratonton yang bukan sijil sebenar. */
  function tera(canvas, teks) {
    var c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(w / 2, h / 2); c.rotate(-0.42);
    c.font = '900 ' + Math.round(Math.min(w / 6, w * 1.25 / teks.length)) + 'px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.globalAlpha = 0.3; c.fillStyle = '#D3203B'; c.fillText(teks, 0, 0); c.restore();
  }
  /* Setiap sijil membawa nama & tandatangan pelulus semasa ia diluluskan (cap), bukan yang terkini. */
  function pasangCap(senarai, cap) {
    if (cap) senarai.forEach(function (s) { if (s.cap) s.oleh = { PENYELARAS: cap[s.cap.PENYELARAS], PRINCIPAL: cap[s.cap.PRINCIPAL] }; });
  }

  /* Simpan sijil DIRILIS ke Google Drive, satu demi satu (pelayan menyusun ikut kelas). Yang tertinggal disambung bila halaman dibuka semula.
     o: { senarai() → sijil belum disimpan, pelulus(), hantar(t, base64) → Promise, papar(teks, siap) } */
  function keDrive(o) {
    var siapT = {}, jalan = false, n = 0;
    function belum() { return o.senarai().filter(function (s) { return !siapT[s.t]; }); }
    function tahan(e) { e.preventDefault(); e.returnValue = ''; }
    function satu(ulang) {
      var l = belum(), s = l[0];
      if (!s) return Promise.resolve();
      o.papar('Menyimpan sijil ke Google Drive: ' + (n + 1) + '/' + (n + l.length) + '. Jangan tutup halaman ini.');
      return pdf([s], o.pelulus()).then(function (b) {
        return new Promise(function (ok, gagal) { var f = new FileReader(); f.onload = function () { ok(String(f.result).split(',')[1]); }; f.onerror = function () { gagal(f.error); }; f.readAsDataURL(b); });
      }).then(function (d) { return o.hantar(s.t, d); }).then(function () { siapT[s.t] = 1; n++; return satu(0); }, function (e) {
        if (ulang < 2 && e.message !== 'SESI_TAMAT') return new Promise(function (ok) { setTimeout(ok, 3000); }).then(function () { return satu(ulang + 1); });
        throw e;
      });
    }
    return function () {
      if (jalan || !belum().length) return;
      jalan = true; n = 0; window.addEventListener('beforeunload', tahan);
      satu(0).then(function () { o.papar(n + ' sijil disimpan ke Google Drive.', true); }, function () {
        o.papar('Sebahagian sijil belum disimpan ke Google Drive. Muat semula untuk sambung.', false);
      }).then(function () { jalan = false; window.removeEventListener('beforeunload', tahan); });
    };
  }

  window.Sijil = { tera: tera, pasangCap: pasangCap, keDrive: keDrive, siap: siap, lukis: lukis, pdf: pdf, simpan: simpan, namaFail: namaFail, namaAcara: namaAcara, namaOrang: namaOrang, kategori: kategori, tarikh: tarikh, TEMPAT: TEMPAT, RUMAH: RUMAH };
})();
