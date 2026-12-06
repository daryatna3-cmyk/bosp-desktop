/*
 * BOSP installer skin
 * -------------------
 * Menggambar desain 480x320 dari build/skin/out ke installer NSIS milik
 * electron-builder, untuk SEMUA halaman (welcome, mode, folder, proses,
 * selesai) -- bukan hanya satu halaman.
 *
 * Cara kerja:
 *  1. Caption/border jendela MUI dibuang, jendela dikunci 480x320 dan diberi
 *     sudut membulat.
 *  2. Setiap halaman memasang satu bitmap latar 480x320 berisi seluruh desain
 *     (judul, kartu body, footer, tombol).
 *  3. Tombol yang tergambar di bitmap dijadikan zona klik yang meneruskan
 *     BM_CLICK ke tombol MUI asli (1 = Next/Finish, 2 = Cancel, 3 = Back),
 *     sehingga logika wizard, elevasi UAC, dan pembatalan tetap milik
 *     electron-builder.
 *  4. Kontrol yang butuh keadaan nyata (path folder, progress bar, checkbox
 *     "jalankan aplikasi") ditempatkan di lubang yang sudah disiapkan desain.
 *
 * File ini di-include electron-builder SEBELUM templates/nsis/installer.nsi,
 * jadi hanya boleh berisi !define/Var/!macro di level atas. Semua Function
 * ditulis di dalam !macro customHeader yang baru di-insert setelah MUI2,
 * LogicLib, nsDialogs, dan WinMessages tersedia.
 */

!define BOSP_W 480
!define BOSP_H 320
!define BOSP_SKIN_DIR "${BUILD_RESOURCES_DIR}\skin\out"

/* MUI_PAGE_DIRECTORY bawaan diganti halaman kita sendiri (desain punya kotak
 * path + tombol Browse yang tidak bisa dicapai lewat halaman MUI). */
!ifdef allowToChangeInstallationDirectory
  !undef allowToChangeInstallationDirectory
!endif

/* MUI2 sudah mendefinisikan .onGUIInit sendiri, jadi jangan menimpanya:
 * pakai hook resmi MUI_CUSTOMFUNCTION_GUIINIT yang dipanggil dari dalamnya.
 * Harus di-guard: pass uninstaller juga mengompilasi .onGUIInit, sedangkan
 * BospGuiInit hanya ada di pass installer. */
!ifndef BUILD_UNINSTALLER
  !define MUI_CUSTOMFUNCTION_GUIINIT BospGuiInit
!endif

!ifndef BUILD_UNINSTALLER
  Var BospDlg
  Var BospBackdrop
  Var BospBackdropBmp
  Var BospBmpFile
  Var BospEdit
  Var BospFont
  Var BospProgress
  Var BospDetails
  Var BospRunImg
  Var BospRunBmp
  Var BospRunOn
  Var BospDetailsOn
  Var BospModeBackdrop
  Var BospModeBmpFile
  Var BospModeBmpHandle
  Var BospModeRadioAll
  Var BospModeRadioUser
  Var BospModePage
  Var BospCancelBtn
  Var BospNextBtn
!endif

/* ---------------------------------------------------------------- pages -- */

!macro customWelcomePage
  Page custom BospWelcomeCreate BospWelcomeLeave
!macroend

!macro customPageAfterChangeDir
  Page custom BospDirCreate BospDirLeave
!macroend

!macro customFinishPage
  Page custom BospFinishCreate BospFinishLeave
!macroend

/* Dipanggil electron-builder di akhir Section "install". Desain halaman proses
 * hanya punya tombol Cancel, jadi setelah semua berkas terpasang installer
 * langsung maju ke halaman selesai. */
!macro customInstall
  /* Pintasan desktop DIPAKSA dibuat ulang di setiap pemasangan, termasuk saat
   * memperbarui. Macro bawaan electron-builder ("addDesktopLink") melewati
   * pembuatan pintasan ketika $keepShortcuts aktif -- dan jalur pembaruan
   * memang mengaktifkannya. Akibatnya pintasan lama yang targetnya salah
   * (mis. menunjuk %TEMP%\nsyXXXX.tmp\old-install) ikut bertahan, dan Windows
   * menolak membukanya dengan pesan "telah diubah atau dipindahkan".
   * Di sini targetnya ditulis dari $INSTDIR yang sebenarnya. */
  !ifndef DO_NOT_CREATE_DESKTOP_SHORTCUT
    !ifdef SHORTCUT_NAME
      CreateShortCut "$DESKTOP\${SHORTCUT_NAME}.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" "" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" 0 "" "" "${APP_DESCRIPTION}"
      ClearErrors
      /* AppUserModelID WAJIB dipasang juga di pintasan desktop.
       * electron-builder hanya menuliskannya pada pintasan Start Menu
       * (WinShell::SetLnkAUMI di templates/nsis/installer.nsh). Pintasan desktop
       * dibuat ulang di sini tanpa atribut itu, sehingga saat disematkan ke
       * taskbar Windows menganggapnya program LAIN daripada jendela aplikasi
       * yang sedang berjalan -> muncul dua ikon taskbar (laporan pemilik
       * 2026-12-06). Nilainya sama dengan app.setAppUserModelId di main.js. */
      !ifdef APP_ID
        WinShell::SetLnkAUMI "$DESKTOP\${SHORTCUT_NAME}.lnk" "${APP_ID}"
        ClearErrors
      !endif
    !endif
  !endif
!macroend

/* Kanvas desain 480x320 px harus tampil 1:1, bukan diskalakan Windows.
 * Bitmap desain disiapkan di sini (sebelum GUI dibuat) supaya halaman pertama
 * sudah punya latar saat digambar. */
!macro customInit
  System::Call 'user32::SetProcessDPIAware()'
  InitPluginsDir
  File /oname=$PLUGINSDIR\page-welcome.bmp   "${BOSP_SKIN_DIR}\page-welcome.bmp"
  File /oname=$PLUGINSDIR\page-mode-user.bmp "${BOSP_SKIN_DIR}\page-mode-user.bmp"
  File /oname=$PLUGINSDIR\page-mode-all.bmp  "${BOSP_SKIN_DIR}\page-mode-all.bmp"
  File /oname=$PLUGINSDIR\page-mode.bmp      "${BOSP_SKIN_DIR}\page-mode.bmp"
  File /oname=$PLUGINSDIR\page-dir.bmp       "${BOSP_SKIN_DIR}\page-dir.bmp"
  File /oname=$PLUGINSDIR\page-progress.bmp  "${BOSP_SKIN_DIR}\page-progress.bmp"
  File /oname=$PLUGINSDIR\page-progress-next.bmp "${BOSP_SKIN_DIR}\page-progress-next.bmp"
  File /oname=$PLUGINSDIR\page-finish.bmp    "${BOSP_SKIN_DIR}\page-finish.bmp"
  File /oname=$PLUGINSDIR\chk-on.bmp         "${BOSP_SKIN_DIR}\chk-on.bmp"
  File /oname=$PLUGINSDIR\chk-off.bmp        "${BOSP_SKIN_DIR}\chk-off.bmp"
  File /oname=$PLUGINSDIR\btn-cancel.bmp     "${BOSP_SKIN_DIR}\btn-cancel.bmp"
  File /oname=$PLUGINSDIR\btn-next.bmp       "${BOSP_SKIN_DIR}\btn-next.bmp"
  File /oname=$PLUGINSDIR\btn-finish.bmp     "${BOSP_SKIN_DIR}\btn-finish.bmp"
  CreateFont $BospFont "Segoe UI" 9 400
!macroend

/* --------------------------------------------------------- implementation -- */

!macro customHeader
!ifndef BUILD_UNINSTALLER

  !include "StrContains.nsh"

  /* --------------------------------------------------------------------
   * FindWindowExW lewat System plugin: makensis 3.0.4.1 yang dipakai
   * electron-builder belum punya instruksi FindWindowEx.
   * Masukan : $R0 induk, $R1 anak setelah ini, $R2 nama kelas
   * Keluaran: $R3 handle (0 kalau tidak ada)
   * ------------------------------------------------------------------ */
  Function BospFindChild
    System::Call 'user32::FindWindowExW(p R0, p R1, w R2, p 0) p .R3'
  FunctionEnd

  /* --------------------------------------------------------------------
   * Jendela: buang caption, kunci ukuran, bulatkan sudut, sembunyikan
   * tombol/label MUI asli. Dipanggil ulang di tiap halaman karena NSIS
   * menata ulang jendela setiap kali pindah halaman.
   * ------------------------------------------------------------------ */
  Function BospFixWindow
    /* $r0 dan $R0 adalah variabel yang SAMA (NSIS tidak peka huruf besar/kecil),
     * sedangkan output System::Call ".r0" masuk ke $0. Karena itu seluruh
     * aritmatika di sini memakai register huruf besar saja. */
    System::Call 'user32::GetWindowLongW(p $HWNDPARENT, i -16) i .R8'
    StrCpy $R9 $R8
    IntOp $R8 $R9 & 0x00400000
    IntOp $R9 $R9 - $R8          ; WS_DLGFRAME  (bagian WS_CAPTION)
    IntOp $R8 $R9 & 0x00800000
    IntOp $R9 $R9 - $R8          ; WS_BORDER    (bagian WS_CAPTION)
    IntOp $R8 $R9 & 0x00040000
    IntOp $R9 $R9 - $R8          ; WS_THICKFRAME
    System::Call 'user32::SetWindowLongW(p $HWNDPARENT, i -16, i R9)'
    System::Call 'user32::SetWindowPos(p $HWNDPARENT, p 0, i 0, i 0, i 0, i 0, i 0x0027)'  ; SWP_FRAMECHANGED|NOMOVE|NOSIZE|NOZORDER

    System::Call 'user32::GetSystemMetrics(i 0) i .R6'
    System::Call 'user32::GetSystemMetrics(i 1) i .R7'
    IntOp $R8 $R6 - ${BOSP_W}
    IntOp $R8 $R8 / 2
    IntOp $R9 $R7 - ${BOSP_H}
    IntOp $R9 $R9 / 2
    System::Call 'user32::SetWindowPos(p $HWNDPARENT, p 0, i R8, i R9, i ${BOSP_W}, i ${BOSP_H}, i 0x0064)'

    System::Call 'gdi32::CreateRoundRectRgn(i 0, i 0, i ${BOSP_W}, i ${BOSP_H}, i 10, i 10) p .r0'
    System::Call 'user32::SetWindowRgn(p $HWNDPARENT, p r0, i 1)'

    ; Label (header/branding) disembunyikan; tombol MUI asli TIDAK disembunyikan
    ; melainkan dipindah ke luar kanvas 480x320 (1x1 px di 0,600). Alasannya:
    ; NSIS/MUI hanya *mengaktifkan* kembali tombol Next setelah section selesai,
    ; tidak menampilkannya. Tombol yang di-SW_HIDE akan tetap tak tampak sehingga
    ; wizard tidak pernah bisa maju ke halaman selesai (installer menggantung di
    ; halaman proses) -- itu bug yang membuat tombol Finish tak bereaksi.
    StrCpy $R5 0
    ${Do}
      StrCpy $R0 $HWNDPARENT
      StrCpy $R1 $R5
      StrCpy $R2 "Static"
      Call BospFindChild
      ${If} $R3 == 0
        ${ExitDo}
      ${EndIf}
      ShowWindow $R3 ${SW_HIDE}
      StrCpy $R5 $R3
    ${Loop}
    StrCpy $R5 0
    ${Do}
      StrCpy $R0 $HWNDPARENT
      StrCpy $R1 $R5
      StrCpy $R2 "Button"
      Call BospFindChild
      ${If} $R3 == 0
        ${ExitDo}
      ${EndIf}
      ; tetap "visible" bagi MUI, tetapi di luar kanvas desain
      System::Call 'user32::SetWindowPos(p R3, p 0, i 0, i 600, i 1, i 1, i 0x0014)'
      StrCpy $R5 $R3
    ${Loop}
  FunctionEnd

  Function BospGuiInit
    Call BospFixWindow
  FunctionEnd

  /* ---------------------------------------------------------------- util -- */

  ; Kursor relatif terhadap dialog halaman -> $R1 (x), $R2 (y)
  Function BospCursor
    System::Call 'user32::GetCursorPos(@R0)'
    System::Call '*$R0(i.R1,i.R2)'
    System::Call 'user32::ScreenToClient(p$BospDlg,@R0)'
    System::Call '*$R0(i.R1,i.R2)'
  FunctionEnd

  ; Pasang bitmap latar 480x320 sebagai anak paling dasar dari dialog halaman.
  Function BospAttach
    System::Call 'user32::SetWindowPos(p$BospDlg, p0, i0, i0, i${BOSP_W}, i${BOSP_H}, i0x0004)'
    ${NSD_CreateBitmap} 0 0 ${BOSP_W} ${BOSP_H} ""
    Pop $BospBackdrop
    ${NSD_SetImage} $BospBackdrop "$PLUGINSDIR\$BospBmpFile" $BospBackdropBmp
    System::Call 'user32::SetWindowPos(p$BospBackdrop, p1, i0, i0, i${BOSP_W}, i${BOSP_H}, i0x0010)'
  FunctionEnd

  Function BospDetach
    ${NSD_ClearBitmap} $BospBackdrop
    ${NSD_FreeBitmap} $BospBackdropBmp
  FunctionEnd

  /* Halaman instfiles tetap memakai mekanisme MUI asli. Background hanya ditempel
   * sebagai Static di bawah kontrol bawaan; jangan membuat/menutup ulang konteks
   * nsDialogs dan jangan menahan flow MUI_PAGE_INSTFILES. */
  Function BospAttachProgress
    System::Call 'user32::SetWindowPos(p$BospDlg, p0, i0, i0, i${BOSP_W}, i${BOSP_H}, i0x0004)'
    /* PENTING: halaman instfiles BUKAN halaman nsDialogs -- di sini tidak ada
     * nsDialogs::Create / nsDialogs::Show. Plugin nsDialogs masih memegang
     * dialog halaman sebelumnya (halaman folder) yang sudah dimusnahkan,
     * sehingga ${NSD_CreateBitmap}/${NSD_SetImage} di sini membuat
     * nsDialogs.dll melanggar akses (0xC0000005 di nsDialogs.dll+0x1A92)
     * tepat ketika halaman proses tampil: jendela installer membeku di
     * "Setup sedang menyalin berkas aplikasi" lalu prosesnya mati (3 percobaan
     * penginstalan 1.0.16 tercatat sebagai APPCRASH di Event Viewer).
     * Kontrol STATIC + SS_BITMAP dibuat langsung lewat Win32 supaya tidak
     * menyentuh state plugin. */
    System::Call 'user32::CreateWindowExW(i 0, t "Static", t "", i 0x5000000E, i 0, i 0, i ${BOSP_W}, i ${BOSP_H}, p $BospDlg, p 0, p 0, p 0) p .R4'
    StrCpy $BospBackdrop $R4
    System::Call 'user32::LoadImageW(p 0, t "$PLUGINSDIR\$BospBmpFile", i 0, i 0, i 0, i 0x0010) p .R6'
    StrCpy $BospBackdropBmp $R6
    ${If} $BospBackdrop != 0
      SendMessage $BospBackdrop ${STM_SETIMAGE} 0 $BospBackdropBmp
      System::Call 'user32::SetWindowPos(p$BospBackdrop, p1, i0, i0, i${BOSP_W}, i${BOSP_H}, i0x0010)'
    ${EndIf}
  FunctionEnd

  /* Tombol Batal halaman proses: tombol Cancel ASLI milik wizard diambil alih,
   * diberi gaya BS_BITMAP + gambar btn-cancel.bmp, lalu dipindah ke posisi pil
   * desain. Tidak membuat tombol baru dengan ID 2: tombol duplikat membayangi
   * GetDlgItem($HWNDPARENT, 2) milik NSIS dan bisa mengacaukan state wizard. */
  Function BospProgressCancel
    GetDlgItem $BospCancelBtn $HWNDPARENT 2
    ${If} $BospCancelBtn == 0
      Return
    ${EndIf}
    ; GWL_STYLE: buang bit tipe tombol (BS_TYPEMASK 0x0F), pasang BS_BITMAP 0x80
    System::Call 'user32::GetWindowLongW(p$BospCancelBtn, i -16) i .R5'
    IntOp $R5 $R5 & 0xFFFFFFF0
    IntOp $R5 $R5 | 0x80
    System::Call 'user32::SetWindowLongW(p$BospCancelBtn, i -16, i $R5)'
    System::Call 'user32::LoadImageW(p 0, t "$PLUGINSDIR\btn-cancel.bmp", i 0, i 0, i 0, i 0x0010) p .R6'
    SendMessage $BospCancelBtn ${BM_SETIMAGE} 0 $R6
    System::Call 'user32::SetWindowPos(p$BospCancelBtn, p0, i410, i280, i60, i27, i0x0014)'
    ShowWindow $BospCancelBtn ${SW_SHOW}
    ; Desain halaman proses tidak punya Back/Next. MUI menampilkan kembali
    ; tombol itu setelah section selesai, jadi keduanya dipindah keluar
    ; kanvas 480x320 dan bukan sekadar disembunyikan.
    GetDlgItem $R7 $HWNDPARENT 3
    ${If} $R7 != 0
      System::Call 'user32::SetWindowPos(p$R7, p0, i0, i600, i1, i1, i0x0014)'
    ${EndIf}
    ; Next/Back asli juga diparkir di luar kanvas: halaman proses memakai pil
    ; "Lanjut" sendiri (lihat BospProgressNext). Bila tidak diparkir, tombol abu
    ; abu bawaan MUI muncul di footer dan menimpa desain.
    GetDlgItem $R7 $HWNDPARENT 1
    ${If} $R7 != 0
      System::Call 'user32::SetWindowPos(p$R7, p0, i0, i600, i1, i1, i0x0014)'
    ${EndIf}
  FunctionEnd

  /* Tombol Next ASLI dipasang di kanvas desain (posisi pil "Lanjut" di footer,
   * sama seperti halaman lain). Selama berkas masih disalin tombol ini nonaktif
   * oleh MUI, lalu aktif sendiri begitu section selesai -- dan klik pengguna di
   * situ yang memindahkan wizard ke halaman selesai.
   *
   * Ini satu-satunya mekanisme yang bekerja: klik yang dikirim dari skrip
   * (BM_CLICK/WM_COMMAND) selalu dibuang karena tombol masih nonaktif pada saat
   * itu, dan .onInstSuccess baru dipanggil setelah wizard berakhir. */
  Function BospProgressNext
    /* Pil "Lanjut" di halaman proses dibuat sebagai STATIC bergambar
     * (SS_BITMAP|SS_NOTIFY), bukan Button:
     *   - Button BS_BITMAP di sini tidak pernah tergambar, sehingga tahap
     *     "menyalin berkas" tampak tanpa jalan keluar; dan
     *   - memberi gaya pada tombol Next ASLI tidak bertahan: MUI mengembalikan
     *     gayanya jadi pushbutton biasa (terbukti: style terbaca 0x...081)
     *     begitu section selesai, jadi pil desain berubah jadi tombol abu-abu.
     * Static ber-ID 1 (IDOK) + SS_NOTIFY akan mengirim WM_COMMAND/1 ke jendela
     * wizard, yaitu pesan yang sama dengan klik tombol Next -- jadi klik pil ini
     * tetap diproses NSIS, dan diabaikan selama berkas masih disalin. */
    System::Call 'user32::CreateWindowExW(i 0, t "Static", t "", i 0x5000010E, i 314, i 280, i 88, i 27, p $HWNDPARENT, p 1, p 0, p 0) p .R7'
    ${If} $R7 == 0
      Return
    ${EndIf}
    StrCpy $BospNextBtn $R7
    System::Call 'user32::LoadImageW(p 0, t "$PLUGINSDIR\btn-next.bmp", i 0, i 0, i 0, i 0x0010) p .R6'
    SendMessage $R7 ${STM_SETIMAGE} 0 $R6
    ; naikkan di atas dialog halaman (#32770) yang menutupi seluruh kanvas
    ; (p0 = HWND_TOP, 0x0010 = SWP_NOACTIVATE)
    System::Call 'user32::SetWindowPos(p$R7, p0, i314, i280, i88, i27, i0x0010)'
    ; Paksa gambar langsung tampil. Tanpa ini pil baru terlihat setelah kursor
    ; melewatinya (repaint dipicu hover), sehingga tahap penyalinan tampak
    ; seperti macet tanpa tombol "Lanjut".
    System::Call 'user32::InvalidateRect(p$R7, p0, i1)'
    System::Call 'user32::UpdateWindow(p$R7)'
  FunctionEnd


  /* Tombol Finish halaman selesai: tombol asli wizard dipakai supaya
   * penutupan installer tetap ditangani NSIS, tetapi digambar dengan pil
   * desain. Zona klik di latar tidak cukup: klik pada pil bisa tidak
   * sampai ke handler latar, sementara tombol asli selalu andal. */
  Function BospFinishButton
    /* Pil "Finish" sudah tercetak di page-finish.bmp; kliknya ditangani zona
     * klik BospClickFinish (x 382..470, y 280..307). Yang perlu dilakukan di
     * sini hanya membersihkan pil "Lanjut" milik halaman proses (anak jendela
     * wizard, jadi tidak ikut hancur bersama dialog halaman) dan memarkir tombol
     * bawaan MUI supaya tidak muncul sebagai tombol abu-abu di footer. */
    ${If} $BospNextBtn != 0
      System::Call 'user32::DestroyWindow(p$BospNextBtn)'
      StrCpy $BospNextBtn 0
    ${EndIf}
    GetDlgItem $R7 $HWNDPARENT 1
    ${If} $R7 != 0
      System::Call 'user32::SetWindowPos(p$R7, p0, i0, i600, i1, i1, i0x0014)'
    ${EndIf}
    GetDlgItem $R7 $HWNDPARENT 3
    ${If} $R7 != 0
      System::Call 'user32::SetWindowPos(p$R7, p0, i0, i600, i1, i1, i0x0014)'
    ${EndIf}
  FunctionEnd

  Function BospDrag
    System::Call 'user32::ReleaseCapture()'
    SendMessage $HWNDPARENT ${WM_NCLBUTTONDOWN} 2 0
  FunctionEnd

  ; Teruskan klik ke tombol MUI asli: 1 = Next/Finish, 2 = Cancel, 3 = Back
  Function BospNext
    GetDlgItem $0 $HWNDPARENT 1
    SendMessage $0 ${BM_CLICK} 0 0
  FunctionEnd

  Function BospBack
    GetDlgItem $0 $HWNDPARENT 3
    SendMessage $0 ${BM_CLICK} 0 0
  FunctionEnd

  Function BospCancel
    GetDlgItem $0 $HWNDPARENT 2
    SendMessage $0 ${BM_CLICK} 0 0
  FunctionEnd

  /* ------------------------------------------------------------- welcome -- */

  Function BospWelcomeCreate
    nsDialogs::Create 1018
    Pop $BospDlg
    ${If} $BospDlg == error
      Abort
    ${EndIf}
    Call BospFixWindow
    StrCpy $BospBmpFile "page-welcome.bmp"
    Call BospAttach
    ${NSD_OnClick} $BospBackdrop BospClickWelcome
    nsDialogs::Show
    Call BospDetach
  FunctionEnd

  Function BospWelcomeLeave
  FunctionEnd

  Function BospClickWelcome
    Call BospCursor
    ${If} $R2 <= 30
    ${AndIf} $R1 <= 380
      Call BospDrag
      Return
    ${EndIf}
    ${If} $R1 >= 314
    ${AndIf} $R1 <= 404
    ${AndIf} $R2 >= 280
    ${AndIf} $R2 <= 307
      Call BospNext
      Return
    ${EndIf}
    ${If} $R1 >= 410
    ${AndIf} $R1 <= 470
    ${AndIf} $R2 >= 280
    ${AndIf} $R2 <= 307
      Call BospCancel
      Return
    ${EndIf}
  FunctionEnd

  /* ----------------------------------------------------------- folder -- */

  Function BospDirCreate
    ${If} ${isUpdated}
      Abort
    ${EndIf}
    nsDialogs::Create 1018
    Pop $BospDlg
    ${If} $BospDlg == error
      Abort
    ${EndIf}
    Call BospFixWindow
    /* $INSTDIR bisa kosong di sini: template electron-builder baru mengisinya di
     * fungsi leave halaman pilihan mode, sehingga halaman folder kita menerima
     * string kosong (kotak path tampil kosong dan instalasi langsung gagal).
     * Isi default per-pengguna lebih dulu supaya halaman ini selalu punya nilai. */
    ${If} $INSTDIR == ""
      StrCpy $INSTDIR "$LOCALAPPDATA\Programs\${APP_FILENAME}"
    ${EndIf}
    StrCpy $BospBmpFile "page-dir.bmp"
    Call BospAttach

    ${NSD_CreateText} 30 156 320 24 "$INSTDIR"
    Pop $BospEdit
    SendMessage $BospEdit ${WM_SETFONT} $BospFont 1
    /* Kotak path harus BERADA DI ATAS bitmap latar.
     * ${NSD_CreateBitmap} menaruh latar (Static 480x320) di bawah, tetapi
     * nsDialogs::Show menaikkannya kembali sehingga kotak kosong yang tercetak
     * di page-dir.bmp menutupi kontrol Edit -- kontrolnya ada, teksnya ada
     * (GetWindowText membacanya), tetapi pengguna hanya melihat kotak kosong
     * dan terpaksa klik Browse. Setelah semua kontrol jadi, Edit dinaikkan ke
     * puncak z-order (HWND_TOP = p0, SWP_NOSIZE|SWP_NOMOVE|SWP_NOACTIVATE). */
    System::Call 'user32::SetWindowPos(p$BospEdit, p0, i0, i0, i0, i0, i0x0013)'
    ; kotak di desain sudah punya bingkai sendiri
    System::Call 'user32::GetWindowLongW(p$BospEdit, i -20) i .R8'
    IntOp $R8 $R8 & 0xFFFFFDFF
    /* BUG lama: nilainya dikirim sebagai "i R8" (tanpa $). NSIS membacanya sebagai
     * teks, bukan isi variabel, sehingga extended style kontrol diisi sampah --
     * termasuk bit WS_EX_TRANSPARENT -- dan kotak path jadi tak terlihat beserta
     * teksnya. Harus "i $R8". */
    System::Call 'user32::SetWindowLongW(p$BospEdit, i -20, i $R8)'

    ${NSD_OnClick} $BospBackdrop BospClickDir
    nsDialogs::Show
    Call BospDetach
  FunctionEnd

  Function BospDirLeave
    ${NSD_GetText} $BospEdit $0
    ${If} $0 == ""
      StrCpy $0 "$LOCALAPPDATA\Programs\${APP_FILENAME}"
    ${EndIf}
    StrCpy $INSTDIR $0
    ; electron-builder selalu memasang ke subfolder aplikasi
    ${StrContains} $1 "${APP_FILENAME}" "$INSTDIR"
    ${If} $1 == ""
      StrCpy $INSTDIR "$INSTDIR\${APP_FILENAME}"
    ${EndIf}
  FunctionEnd

  Function BospBrowse
    nsDialogs::SelectFolderDialog "Pilih folder instalasi" "$INSTDIR"
    Pop $0
    ${If} $0 != error
    ${AndIf} $0 != ""
      StrCpy $INSTDIR $0
      ${NSD_SetText} $BospEdit "$INSTDIR"
    ${EndIf}
  FunctionEnd

  Function BospClickDir
    Call BospCursor
    ${If} $R2 <= 30
    ${AndIf} $R1 <= 380
      Call BospDrag
      Return
    ${EndIf}
    ${If} $R1 >= 356
    ${AndIf} $R1 <= 460
    ${AndIf} $R2 >= 150
    ${AndIf} $R2 <= 186
      Call BospBrowse
      Return
    ${EndIf}
    ${If} $R1 >= 236
    ${AndIf} $R1 <= 308
    ${AndIf} $R2 >= 280
    ${AndIf} $R2 <= 307
      Call BospBack
      Return
    ${EndIf}
    ${If} $R1 >= 314
    ${AndIf} $R1 <= 404
    ${AndIf} $R2 >= 280
    ${AndIf} $R2 <= 307
      Call BospNext
      Return
    ${EndIf}
    ${If} $R1 >= 410
    ${AndIf} $R1 <= 470
    ${AndIf} $R2 >= 280
    ${AndIf} $R2 <= 307
      Call BospCancel
      Return
    ${EndIf}
  FunctionEnd

  /* ---------------------------------------------------------- progress -- */

  ; Dipanggil MUI_PAGE_CUSTOMFUNCTION_SHOW pada halaman instfiles.
  Function BospProgressShow
    Call BospFixWindow

    ; dialog halaman instfiles adalah anak #32770 dari jendela wizard
    StrCpy $R0 $HWNDPARENT
    StrCpy $R1 0
    StrCpy $R2 "#32770"
    Call BospFindChild
    StrCpy $BospDlg $R3
    ${If} $BospDlg == 0
      Return
    ${EndIf}

    StrCpy $R0 $BospDlg
    StrCpy $R1 0
    StrCpy $R2 "msctls_progress32"
    Call BospFindChild
    StrCpy $BospProgress $R3

    StrCpy $R0 $BospDlg
    StrCpy $R1 0
    StrCpy $R2 "SysListView32"
    Call BospFindChild
    StrCpy $BospDetails $R3

    /* Varian bitmap yang SUDAH memuat pil "Next >" di posisi 314,280. Pil itu
     * dicetak di bitmap karena kontrol Button/Static bergambar di halaman ini
     * tidak pernah tergambar (tertutup dialog halaman), sedangkan tombol yang
     * diparkir/di-restyle MUI berubah jadi tombol abu-abu. Kontrol Static
     * transparan ber-ID 1 tepat di atas pil tetap dipasang sebagai penerima
     * klik (lihat BospProgressNext). */
    StrCpy $BospBmpFile "page-progress-next.bmp"
    Call BospAttachProgress

    ; Halaman progress harus tetap menjalankan section install milik NSIS.
    ; Karena itu kontrol bawaan tidak dihancurkan; hanya diposisikan ulang di
    ; atas bitmap desain seperti implementasi 1.0.15/skin lama.
    ${If} $BospProgress != 0
      /* Sisipkan bilah TEPAT di depan bitmap latar (HWND_INSERTAFTER =
       * $BospBackdrop). Sebelumnya dipakai HWND_TOP, tetapi hasilnya bilah tetap
       * tertimbun bitmap desain -- bilah terbaca 100% lewat PBM_GETPOS namun
       * yang tampak hanya kotak track kosong yang tercetak di bitmap. */
      System::Call 'user32::SetWindowPos(p$BospProgress, p$BospBackdrop, i28, i137, i270, i24, i0x0010)'
      SendMessage $BospProgress ${PBM_SETBARCOLOR} 0 0x001EA846
      SendMessage $BospProgress ${PBM_SETBKCOLOR} 0 0x00FEF9F5
      /* JANGAN menyentuh PBM_SETRANGE(32) di sini. NSIS sudah mengisi jangkauan
       * bilah dengan TOTAL BYTE berkas yang akan disalin dan menggerakkannya per
       * byte; nilai itulah yang membuat persentase akurat. Percobaan sebelumnya
       * memaksa range 0..100, sehingga posisi kiriman NSIS (yang berskala byte,
       * bisa ratusan juta) langsung dijepit ke ujung kiri: bilah mentok 100%
       * sejak detik pertama dan tampak "macet di penyalinan".
       * Diukur ulang setelah range tidak disentuh: bilah naik 0->100 mengikuti
       * laju penyalinan 3.239 berkas (~20 detik pada mesin uji). */
    ${EndIf}
    ${If} $BospDetails != 0
      System::Call 'user32::SetWindowPos(p$BospDetails, p0, i28, i174, i296, i24, i0x0004)'
      ShowWindow $BospDetails ${SW_HIDE}
    ${EndIf}
    StrCpy $BospDetailsOn 0
    Call BospProgressCancel
    Call BospProgressNext
  FunctionEnd

  /* ------------------------------------------------------------ finish -- */

  Function BospFinishCreate
    nsDialogs::Create 1018
    Pop $BospDlg
    ${If} $BospDlg == error
      Abort
    ${EndIf}
    Call BospFixWindow
    StrCpy $BospBmpFile "page-finish.bmp"
    Call BospAttach

    StrCpy $BospRunOn 1
    ${NSD_CreateBitmap} 26 168 224 28 ""
    Pop $BospRunImg
    ${NSD_SetImage} $BospRunImg "$PLUGINSDIR\chk-on.bmp" $BospRunBmp
    ${NSD_OnClick} $BospRunImg BospToggleRun
    ${NSD_OnClick} $BospBackdrop BospClickFinish
    Call BospFinishButton
    nsDialogs::Show
    Call BospDetach
  FunctionEnd

  /* Dipanggil saat halaman selesai ditinggalkan (tombol Finish). Di sinilah
   * aplikasi dijalankan bila checkbox "Jalankan Kertas Kerja BOSP" aktif --
   * sama seperti MUI_FINISHPAGE_RUN pada halaman selesai bawaan. */
  Function BospFinishLeave
    ${If} $BospRunOn == 1
      ${If} $launchLink != ""
        ExecShell "open" "$launchLink"
      ${Else}
        ExecShell "open" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
      ${EndIf}
    ${EndIf}
  FunctionEnd

  Function BospToggleRun
    ${If} $BospRunOn == 1
      StrCpy $BospRunOn 0
      ${NSD_SetImage} $BospRunImg "$PLUGINSDIR\chk-off.bmp" $BospRunBmp
    ${Else}
      StrCpy $BospRunOn 1
      ${NSD_SetImage} $BospRunImg "$PLUGINSDIR\chk-on.bmp" $BospRunBmp
    ${EndIf}
  FunctionEnd

  Function BospClickFinish
    Call BospCursor
    ${If} $R2 <= 30
    ${AndIf} $R1 <= 380
      Call BospDrag
      Return
    ${EndIf}
    ${If} $R1 >= 26
    ${AndIf} $R1 <= 250
    ${AndIf} $R2 >= 168
    ${AndIf} $R2 <= 196
      Call BospToggleRun
      Return
    ${EndIf}
    ${If} $R1 >= 382
    ${AndIf} $R1 <= 470
    ${AndIf} $R2 >= 280
    ${AndIf} $R2 <= 307
      /* Pil "Finish": jangan ExecShell+Quit di sini. Quit dari dalam handler
       * klik halaman nsDialogs tidak pernah diproses selama nsDialogs::Show
       * masih memutar dialognya (terbukti: aplikasi ikut terbuka, tetapi
       * installer tetap hidup di halaman ini -- bahkan bisa membuka aplikasi
       * dua kali). Jalur yang benar: teruskan klik ke tombol Finish asli,
       * lalu BospFinishLeave yang menjalankan aplikasi dan wizard menutup
       * dirinya sendiri. */
      Call BospNext
    ${EndIf}
  FunctionEnd

  /* -------------------------------------------------------- mode (paint) -- */

  /* Ganti latar sesuai pilihan. Bitmap lama TIDAK di-Clear/Free: menghancurkan
   * bitmap yang sedang dipakai kontrol membuat kontrol berhenti mengirim
   * notifikasi klik, sehingga tombol Lanjut/Batal di halaman ini mati. */
  Function BospModePaint
    SendMessage $BospModeRadioAll ${BM_GETCHECK} 0 0 $R6
    ${If} $HasTwoAvailableOptions != "1"
      StrCpy $BospModeBmpFile "$PLUGINSDIR\page-mode.bmp"
      StrCpy $7 "Instalasi baru untuk pengguna ini."
    ${ElseIf} $R6 == ${BST_CHECKED}
      StrCpy $BospModeBmpFile "$PLUGINSDIR\page-mode-all.bmp"
      ${If} $hasPerMachineInstallation == "1"
        StrCpy $7 "Instalasi semua pengguna sudah ada. Setup akan memperbarui versi lama."
      ${Else}
        StrCpy $7 "Instalasi baru untuk semua pengguna komputer ini."
      ${EndIf}
    ${Else}
      StrCpy $BospModeBmpFile "$PLUGINSDIR\page-mode-user.bmp"
      ${If} $hasPerUserInstallation == "1"
        StrCpy $7 "Instalasi pengguna ini sudah ada. Setup akan memperbarui versi lama."
      ${Else}
        StrCpy $7 "Instalasi baru untuk pengguna ini."
      ${EndIf}
    ${EndIf}
    ${NSD_SetImage} $BospModeBackdrop "$BospModeBmpFile" $BospModeBmpHandle
    System::Call 'user32::SetWindowPos(p$BospModeBackdrop, p1, i0, i0, i${BOSP_W}, i${BOSP_H}, i0x0010)'
    System::Call 'user32::InvalidateRect(p$BospModeBackdrop, p0, i1)'
    SendMessage $RadioButtonLabel1 ${WM_SETTEXT} 0 "STR:$7"
  FunctionEnd

  Function BospModeAreaClick
    System::Call 'user32::GetCursorPos(@R0)'
    System::Call '*$R0(i.R1,i.R2)'
    System::Call 'user32::ScreenToClient(p$BospModePage,@R0)'
    System::Call '*$R0(i.R1,i.R2)'
    ${If} $R2 <= 30
    ${AndIf} $R1 <= 380
      Call BospDrag
      Return
    ${EndIf}
    ${If} $R1 >= 32
    ${AndIf} $R1 <= 300
      ${If} $R2 >= 130
      ${AndIf} $R2 <= 158
        ${If} $HasTwoAvailableOptions == "1"
          SendMessage $BospModeRadioAll ${BM_CLICK} 0 0
        ${EndIf}
        Return
      ${EndIf}
      ${If} $R2 >= 164
      ${AndIf} $R2 <= 192
        SendMessage $BospModeRadioUser ${BM_CLICK} 0 0
        Return
      ${EndIf}
    ${EndIf}
    ${If} $R1 >= 314
    ${AndIf} $R1 <= 404
    ${AndIf} $R2 >= 280
    ${AndIf} $R2 <= 307
      Call BospNext
      Return
    ${EndIf}
    ${If} $R1 >= 410
    ${AndIf} $R1 <= 470
    ${AndIf} $R2 >= 280
    ${AndIf} $R2 <= 307
      Call BospCancel
      Return
    ${EndIf}
  FunctionEnd

!endif
!macroend

