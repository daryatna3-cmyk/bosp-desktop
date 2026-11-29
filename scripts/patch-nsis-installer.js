const fs = require('fs');
const path = require('path');

/*
 * Menyambungkan skin (build/installer.nsh) ke template NSIS milik
 * electron-builder.
 *
 * Sumber kebenaran selalu salinan asli di build/nsis/*.pristine.nsh, jadi
 * skrip ini deterministik: input sama -> output sama, tidak ada suntikan yang
 * menumpuk dari build sebelumnya.
 *
 * Dua template disentuh:
 *
 *  1. multiUserUi.nsh -- halaman "Pilihan Instalasi" (per pengguna / semua
 *     pengguna) adalah halaman PageEx milik template ini. Latar 480x320,
 *     radio asli disembunyikan, label info dipindah ke panel yang dilukis, dan
 *     klik pada baris pil diteruskan ke radio asli sehingga elevasi UAC serta
 *     deteksi instalasi lama tetap berjalan.
 *
 *  2. assistedInstaller.nsh -- halaman instfiles diberi callback SHOW agar
 *     latar proses dipasang begitu halaman tampil, bukan setelah section
 *     berjalan.
 */

const NSIS = path.join(__dirname, '..', 'node_modules', 'app-builder-lib', 'templates', 'nsis');
const PRISTINE = path.join(__dirname, '..', 'build', 'nsis');

const tok = name => '${' + name + '}';

function load(name) {
  const pristine = path.join(PRISTINE, `${name}.pristine.nsh`);
  const target = path.join(NSIS, `${name}.nsh`);
  if (!fs.existsSync(pristine)) {
    if (!fs.existsSync(target)) {
      throw new Error(`Template NSIS tidak ditemukan: ${target}`);
    }
    fs.copyFileSync(target, pristine);
  }
  return { pristine, target, src: fs.readFileSync(pristine, 'utf8').replace(/\r\n/g, '\n') };
}

function makeEditor(ctx, label) {
  const need = (src, anchor) => {
    const at = src.indexOf(anchor);
    if (at < 0) throw new Error(`Anchor ${label} tidak ditemukan: ${anchor.trim().slice(0, 60)}`);
    return at;
  };
  return {
    after(anchor, addition) {
      const at = need(ctx.src, anchor);
      ctx.src = ctx.src.slice(0, at + anchor.length) + addition + ctx.src.slice(at + anchor.length);
    },
    before(anchor, addition) {
      const at = need(ctx.src, anchor);
      ctx.src = ctx.src.slice(0, at) + addition + ctx.src.slice(at);
    },
    replace(anchor, replacement) {
      const at = need(ctx.src, anchor);
      ctx.src = ctx.src.slice(0, at) + replacement + ctx.src.slice(at + anchor.length);
    },
  };
}

const rows = list => (Array.isArray(list) ? list.join('\n') : list) + '\n';

/* ------------------------------------------------------- multiUserUi.nsh -- */

{
  const ctx = load('multiUserUi');
  const ed = makeEditor(ctx, 'multiUserUi.nsh');

  /* Header MUI tidak dipakai halaman ini (judulnya sudah ada di bitmap). */
  ed.replace(
    '!insertmacro MUI_HEADER_TEXT "$(chooseInstallationOptions)" "$(whoShouldThisApplicationBeInstalledFor)"',
    '!insertmacro MUI_HEADER_TEXT "Pilihan Instalasi" "Aplikasi ini dipasang untuk siapa?"',
  );

  /* Dialog halaman disamakan dengan kanvas desain. */
  ed.after(
    '\t\tnsDialogs::Create 1018\n\t\tPop $MultiUser.InstallModePage\n',
    rows([
      '',
      '\t\t!ifndef BUILD_UNINSTALLER',
      '\t\t\tStrCpy $BospModePage $MultiUser.InstallModePage',
      '\t\t\tStrCpy $BospDlg $MultiUser.InstallModePage',
      '\t\t\tCall BospFixWindow',
      `\t\t\tSystem::Call 'user32::SetWindowPos(p$BospModePage, p0, i0, i0, i${tok('BOSP_W')}, i${tok('BOSP_H')}, i0x0004)'`,
      '\t\t!endif',
      '',
    ]),
  );

  /* Radio asli tetap hidup (menyimpan keadaan + memicu InstModeChange) tapi
   * tidak digambar; baris pil di bitmap yang menjadi sasaran klik. */
  ed.after(
    '\t\tPop $RadioButtonLabel1\n',
    rows([
      '',
      '\t\t!ifndef BUILD_UNINSTALLER',
      '\t\t\tStrCpy $BospModeRadioAll $MultiUser.InstallModePage.AllUsers',
      '\t\t\tStrCpy $BospModeRadioUser $MultiUser.InstallModePage.CurrentUser',
      `\t\t\tShowWindow $MultiUser.InstallModePage.Text ${tok('SW_HIDE')}`,
      `\t\t\tShowWindow $MultiUser.InstallModePage.AllUsers ${tok('SW_HIDE')}`,
      `\t\t\tShowWindow $MultiUser.InstallModePage.CurrentUser ${tok('SW_HIDE')}`,
      `\t\t\t${tok('NSD_CreateBitmap')} 0 0 ${tok('BOSP_W')} ${tok('BOSP_H')} ""`,
      '\t\t\tPop $BospModeBackdrop',
      '\t\t\tCall BospModePaint',
      '; Label upgrade bawaan dipindah ke dalam panel yang dilukis desain:',
      '; mulai di kanan ikon info (x=64) dan tanpa warna latar supaya',
      '; gradien panel di belakangnya tetap terlihat.',
      '\t\t\tSetCtlColors $RadioButtonLabel1 "0x3D5A78"',
      "\t\t\tSystem::Call 'user32::SetWindowPos(p$RadioButtonLabel1, p0, i64, i199, i284, i56, i0x0014)'",
      `\t\t\t${tok('NSD_OnClick')} $BospModeBackdrop BospModeAreaClick`,
      '\t\t!endif',
      '',
    ]),
  );

  /* Setiap perubahan pilihan mengganti latar (pil yang menyala ikut pindah). */
  ed.after(
    `\t\tSendMessage $RadioButtonLabel1 ${tok('WM_SETTEXT')} 0 "STR:$7"\n`,
    rows([
      '\t\t!ifndef BUILD_UNINSTALLER',
      '\t\t\tCall BospModePaint',
      '\t\t!endif',
    ]),
  );

  /* Bitmap dilepas setelah dialog modal selesai. */
  ed.after(
    '\t\t!insertmacro MUI_PAGE_FUNCTION_CUSTOM SHOW\n\t\tnsDialogs::Show\n',
    rows([
      '\t\t!ifndef BUILD_UNINSTALLER',
      `\t\t\t${tok('NSD_ClearBitmap')} $BospModeBackdrop`,
      `\t\t\t${tok('NSD_FreeBitmap')} $BospModeBmpHandle`,
      '\t\t!endif',
    ]),
  );

  fs.writeFileSync(ctx.target, ctx.src, 'utf8');
  if (!ctx.src.includes('BospModePaint') || !ctx.src.includes('UAC_RunElevated')) {
    throw new Error('Hasil patch multiUserUi.nsh kehilangan bagian wajib.');
  }
  console.log('multiUserUi.nsh  : halaman mode memakai latar desain 480x320');
}

/* ---------------------------------------------------- assistedInstaller.nsh -- */

{
  const ctx = load('assistedInstaller');
  const ed = makeEditor(ctx, 'assistedInstaller.nsh');

  /* SHOW berjalan tepat setelah dialog halaman instfiles dibuat, jadi latar
   * proses sudah terpasang sebelum byte pertama diekstrak. */
  ed.before(
    '  !insertmacro MUI_PAGE_INSTFILES\n',
    '  !define MUI_PAGE_CUSTOMFUNCTION_SHOW BospProgressShow\n\n',
  );

  fs.writeFileSync(ctx.target, ctx.src, 'utf8');
  if (!ctx.src.includes('BospProgressShow')) {
    throw new Error('Hasil patch assistedInstaller.nsh kehilangan bagian wajib.');
  }
  console.log('assistedInstaller: halaman proses memakai callback BospProgressShow');
}
