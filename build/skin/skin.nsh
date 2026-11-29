/*
 * BOSP installer skin — renders the 480x320 Aero design (build/skin/out) in
 * electron-builder's assisted NSIS installer.
 *
 * Approach: the window caption is stripped and the window is fixed at 480x320.
 * Each page paints its own full-window bitmap from build/skin/out. Native MUI
 * chrome (header image, header text, footer buttons) is hidden, and the footer
 * buttons drawn inside the bitmap are wired as click regions that forward
 * BM_CLICK to the real MUI buttons, so the wizard logic (elevation, back/next
 * state, abort) stays electron-builder's own. Controls that need real state
 * (path edit, progress bar, details list, run checkbox) are placed on top of
 * the painted placeholders.
 *
 * Included from assistedInstaller.nsh, after MUI2/LogicLib/nsDialogs are
 * available and before the first page is inserted.
 */

!define BOSP_W 480
!define BOSP_H 320
!define BOSP_SKIN_DIR "${BUILD_RESOURCES_DIR}\skin\out"

Var BospDlg
Var BospBackdrop
Var BospBackdropBmp
Var BospBmp
Var BospInfo
Var BospEdit
Var BospProgress
Var BospDetails
Var BospRunImg
Var BospRunBmp
Var BospRunOn
Var BospDetailsOn

/* ---------------------------------------------------------------- chrome -- */

Function BospHideChrome
  StrCpy $R0 0
  ${Do}
    FindWindowEx $HWNDPARENT $R0 "Static" "" $R1
    ${If} $R1 == 0
      ${ExitDo}
    ${EndIf}
    ShowWindow $R1 ${SW_HIDE}
    StrCpy $R0 $R1
  ${Loop}
  StrCpy $R0 0
  ${Do}
    FindWindowEx $HWNDPARENT $R0 "Button" "" $R1
    ${If} $R1 == 0
      ${ExitDo}
    ${EndIf}
    ShowWindow $R1 ${SW_HIDE}
    StrCpy $R0 $R1
  ${Loop}
FunctionEnd

Function .onGUIInit
  InitPluginsDir
  File /oname=$PLUGINSDIR\page-welcome.bmp  "${BOSP_SKIN_DIR}\page-welcome.bmp"
  File /oname=$PLUGINSDIR\page-dir.bmp      "${BOSP_SKIN_DIR}\page-dir.bmp"
  File /oname=$PLUGINSDIR\page-progress.bmp "${BOSP_SKIN_DIR}\page-progress.bmp"
  File /oname=$PLUGINSDIR\page-finish.bmp   "${BOSP_SKIN_DIR}\page-finish.bmp"
  File /oname=$PLUGINSDIR\page-mode-user.bmp "${BOSP_SKIN_DIR}\page-mode-user.bmp"
  File /oname=$PLUGINSDIR\page-mode-all.bmp  "${BOSP_SKIN_DIR}\page-mode-all.bmp"
  File /oname=$PLUGINSDIR\chk-on.bmp        "${BOSP_SKIN_DIR}\chk-on.bmp"
  File /oname=$PLUGINSDIR\chk-off.bmp       "${BOSP_SKIN_DIR}\chk-off.bmp"

  !ifndef BUILD_UNINSTALLER
    ; Buang caption + border tebal, lalu kunci ukuran ke kanvas desain.
    System::Call 'user32::GetWindowLongW(p $HWNDPARENT, i -16) i .r0'
    IntOp $r0 $r0 & 0xFFF3FFFF   ; clear WS_CAPTION (0x00C00000) + WS_THICKFRAME (0x00040000)
    System::Call 'user32::SetWindowLongW(p $HWNDPARENT, i -16, i r0)'
    System::Call 'user32::GetSystemMetrics(i 0) i .r1'
    System::Call 'user32::GetSystemMetrics(i 1) i .r2'
    IntOp $r3 $r1 - ${BOSP_W}
    IntOp $r3 $r3 / 2
    IntOp $r4 $r2 - ${BOSP_H}
    IntOp $r4 $r4 / 2
    System::Call 'user32::SetWindowPos(p $HWNDPARENT, p 0, i r3, i r4, i ${BOSP_W}, i ${BOSP_H}, i 0x0044)'
    System::Call 'gdi32::CreateRoundRectRgn(i 0, i 0, i ${BOSP_W}, i ${BOSP_H}, i 10, i 10) p .r0'
    System::Call 'user32::SetWindowRgn(p $HWNDPARENT, p r0, i 1)'
    Call BospHideChrome
  !endif
FunctionEnd

Function BospDrag
  System::Call 'user32::ReleaseCapture()'
  SendMessage $HWNDPARENT ${WM_NCLBUTTONDOWN} 2 0
FunctionEnd

/* ------------------------------------------------------------- helpers -- */

; $BospDlg harus sudah berisi handle dialog halaman, $BospBmp nama bitmap.
Function BospAttach
  System::Call 'user32::SetWindowPos(p$BospDlg, p0, i0, i0, i${BOSP_W}, i${BOSP_H}, i0x0004)'
  ${NSD_CreateBitmap} 0 0 ${BOSP_W} ${BOSP_H} ""
  Pop $BospBackdrop
  ${NSD_SetImage} $BospBackdrop "$PLUGINSDIR\$BospBmp" $BospBackdropBmp
  System::Call 'user32::SetWindowPos(p$BospBackdrop, p1, i0, i0, i${BOSP_W}, i${BOSP_H}, i0x0010)'
FunctionEnd

; Kursor relatif terhadap dialog halaman -> $R1 (x), $R2 (y).
Function BospCursor
  System::Call 'user32::GetCursorPos(@R0)'
  System::Call '*$R0(i.R1,i.R2)'
  System::Call 'user32::ScreenToClient(p$BospDlg,@R0)'
  System::Call '*$R0(i.R1,i.R2)'
FunctionEnd

!macro BOSP_IN_BOX l t r b
  ${If} $R1 >= ${l}
  ${AndIf} $R1 <= ${r}
  ${AndIf} $R2 >= ${t}
  ${AndIf} $R2 <= ${b}
!macroend

!macro BOSP_CLICK ID
  GetDlgItem $0 $HWNDPARENT ${ID}
  SendMessage $0 ${BM_CLICK} 0 0
!macroend

/* -------------------------------------------------------------- halaman -- */

; Judul jendela di kanvas = area drag.
!macro BOSP_DRAG_ZONE
  !insertmacro BOSP_IN_BOX 0 0 380 30
    Call BospDrag
    Return
  ${EndIf}
!macroend

/* Selamat datang ---------------------------------------------------------- */
Function BospWelcomeCreate
  nsDialogs::Create 1018
  Pop $BospDlg
  ${If} $BospDlg == error
    Abort
  ${EndIf}
  StrCpy $BospBmp "page-welcome.bmp"
  Call BospAttach
  ${NSD_OnClick} $BospBackdrop BospClickWelcome
  Call BospHideChrome
  nsDialogs::Show
FunctionEnd

Function BospWelcomeLeave
FunctionEnd

Function BospClickWelcome
  Call BospCursor
  !insertmacro BOSP_DRAG_ZONE
  !insertmacro BOSP_IN_BOX 314 280 404 307
    !insertmacro BOSP_CLICK 1
    Return
  ${EndIf}
  !insertmacro BOSP_IN_BOX 410 280 470 307
    !insertmacro BOSP_CLICK 2
    Return
  ${EndIf}
FunctionEnd

/* Folder instalasi -------------------------------------------------------- */
Function BospDirCreate
  ${If} ${isUpdated}
    Abort
  ${EndIf}
  nsDialogs::Create 1018
  Pop $BospDlg
  ${If} $BospDlg == error
    Abort
  ${EndIf}
  StrCpy $BospBmp "page-dir.bmp"
  Call BospAttach

  ${NSD_CreateText} 30 156 320 24 "$INSTDIR"
  Pop $BospEdit
  ; kotak di desain sudah punya bingkai: buang client edge bawaan edit.
  System::Call 'user32::GetWindowLongW(p$BospEdit, i -20) i .r0'
  IntOp $r0 $r0 & 0xFFFFFDFF
  System::Call 'user32::SetWindowLongW(p$BospEdit, i -20, i r0)'

  ${NSD_OnClick} $BospBackdrop BospClickDir
  Call BospHideChrome
  nsDialogs::Show
FunctionEnd

Function BospDirLeave
  ${NSD_GetText} $BospEdit $0
  StrCpy $INSTDIR $0
FunctionEnd

Function BospBrowse
  nsDialogs::SelectFolderDialog "Pilih folder instalasi" "$INSTDIR"
  Pop $0
  ${If} $0 != error
    ${If} $0 != ""
      StrCpy $INSTDIR $0
      ${NSD_SetText} $BospEdit "$INSTDIR"
    ${EndIf}
  ${EndIf}
FunctionEnd

Function BospClickDir
  Call BospCursor
  !insertmacro BOSP_DRAG_ZONE
  !insertmacro BOSP_IN_BOX 360 154 456 182
    Call BospBrowse
    Return
  ${EndIf}
  !insertmacro BOSP_IN_BOX 236 280 308 307
    !insertmacro BOSP_CLICK 3
    Return
  ${EndIf}
  !insertmacro BOSP_IN_BOX 314 280 404 307
    !insertmacro BOSP_CLICK 1
    Return
  ${EndIf}
  !insertmacro BOSP_IN_BOX 410 280 470 307
    !insertmacro BOSP_CLICK 2
    Return
  ${EndIf}
FunctionEnd

/* Proses pemasangan ------------------------------------------------------- */
Function BospProgressShow
  FindWindowEx $HWNDPARENT 0 "#32770" "" $BospDlg
  ${If} $BospDlg == 0
    Return
  ${EndIf}
  FindWindowEx $BospDlg 0 "msctls_progress32" "" $BospProgress
  FindWindowEx $BospDlg 0 "SysListView32" "" $BospDetails
  StrCpy $BospBmp "page-progress.bmp"
  Call BospAttach
  ${If} $BospProgress != 0
    System::Call 'user32::SetWindowPos(p$BospProgress, p0, i28, i137, i270, i24, i0x0004)'
  ${EndIf}
  ${If} $BospDetails != 0
    System::Call 'user32::SetWindowPos(p$BospDetails, p0, i27, i173, i298, i22, i0x0004)'
    ShowWindow $BospDetails ${SW_HIDE}
  ${EndIf}
  StrCpy $BospDetailsOn 0
  ${NSD_OnClick} $BospBackdrop BospClickProgress
  Call BospHideChrome
FunctionEnd

Function BospClickProgress
  Call BospCursor
  !insertmacro BOSP_DRAG_ZONE
  !insertmacro BOSP_IN_BOX 26 204 146 230
    ${If} $BospDetails != 0
      ${If} $BospDetailsOn == 1
        ShowWindow $BospDetails ${SW_HIDE}
        StrCpy $BospDetailsOn 0
      ${Else}
        ShowWindow $BospDetails ${SW_SHOW}
        StrCpy $BospDetailsOn 1
      ${EndIf}
    ${EndIf}
    Return
  ${EndIf}
  !insertmacro BOSP_IN_BOX 410 280 470 307
    !insertmacro BOSP_CLICK 2
    Return
  ${EndIf}
FunctionEnd

/* Selesai ----------------------------------------------------------------- */
Function BospFinishCreate
  nsDialogs::Create 1018
  Pop $BospDlg
  ${If} $BospDlg == error
    Abort
  ${EndIf}
  StrCpy $BospBmp "page-finish.bmp"
  Call BospAttach

  StrCpy $BospRunOn 1
  ${NSD_CreateBitmap} 26 168 224 28 ""
  Pop $BospRunImg
  ${NSD_SetImage} $BospRunImg "$PLUGINSDIR\chk-on.bmp" $BospRunBmp
  ${NSD_OnClick} $BospRunImg BospToggleRun
  ${NSD_OnClick} $BospBackdrop BospClickFinish
  Call BospHideChrome
  nsDialogs::Show
FunctionEnd

Function BospFinishLeave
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
  !insertmacro BOSP_DRAG_ZONE
  !insertmacro BOSP_IN_BOX 26 168 250 196
    Call BospToggleRun
    Return
  ${EndIf}
  !insertmacro BOSP_IN_BOX 382 280 470 307
    ${If} $BospRunOn == 1
      ExecShell "open" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    ${EndIf}
    !insertmacro BOSP_CLICK 1
    Return
  ${EndIf}
FunctionEnd

/* Macro yang dipanggil electron-builder -------------------------------- */
!macro customWelcomePage
  Page custom BospWelcomeCreate BospWelcomeLeave
!macroend

!macro customFinishPage
  Page custom BospFinishCreate BospFinishLeave
!macroend
