# -*- mode: python ; coding: utf-8 -*-
import sys
import os
from PyInstaller.utils.hooks import collect_all, collect_submodules, collect_data_files

# ── Venv site-packages path (all packages live here) ─────────────────────
venv_sp = os.path.join(os.path.dirname(os.path.abspath(SPECPATH)),
                       '.venv', 'Lib', 'site-packages')

# ── Resolve pywebview lib/runtimes from venv ──────────────────────────────
webview_pkg  = os.path.join(venv_sp, 'webview')
webview_lib  = os.path.join(webview_pkg, 'lib')
webview_runtimes = os.path.join(webview_lib, 'runtimes')

# ── Collect full packages ─────────────────────────────────────────────────
uvicorn_d,   uvicorn_b,   uvicorn_h   = collect_all('uvicorn')
fastapi_d,   fastapi_b,   fastapi_h   = collect_all('fastapi')
starlette_d, starlette_b, starlette_h = collect_all('starlette')
anyio_d,     anyio_b,     anyio_h     = collect_all('anyio')
pydantic_d,  pydantic_b,  pydantic_h  = collect_all('pydantic')
webview_d,   webview_b,   webview_h   = collect_all('webview')
clr_d,       clr_b,       clr_h       = collect_all('clr')
pythonnet_d, pythonnet_b, pythonnet_h = collect_all('pythonnet')
clrloader_d, clrloader_b, clrloader_h = collect_all('clr_loader')

# ── Build datas ───────────────────────────────────────────────────────────
datas = [
    ('frontend/dist',       'frontend/dist'),
    ('frontend/startup.html','frontend'),
    ('backend',             'backend'),
    ('app',                 'app'),
    ('tools',               'tools'),
    ('database/loghawk.db', 'database'),
]
datas += (uvicorn_d + fastapi_d + starlette_d + anyio_d + pydantic_d
          + webview_d + clr_d + pythonnet_d + clrloader_d)

# pywebview top-level lib DLLs (WebBrowserInterop.x64/x86, WebView2 managed DLLs)
if os.path.isdir(webview_lib):
    for f in os.listdir(webview_lib):
        full = os.path.join(webview_lib, f)
        if os.path.isfile(full):
            datas.append((full, 'webview/lib'))

# pywebview native runtime directories (win-arm64, win-x64, win-x86)
for platform in ('win-arm64', 'win-x64', 'win-x86'):
    native_dir = os.path.join(webview_runtimes, platform, 'native')
    if os.path.isdir(native_dir):
        datas.append((native_dir, f'webview/lib/runtimes/{platform}/native'))

# ── Build binaries ────────────────────────────────────────────────────────
binaries = (uvicorn_b + fastapi_b + starlette_b + anyio_b + pydantic_b
            + webview_b + clr_b + pythonnet_b + clrloader_b)

# ── Hidden imports ────────────────────────────────────────────────────────
hiddenimports = (uvicorn_h + fastapi_h + starlette_h + anyio_h + pydantic_h
                 + webview_h + clr_h + pythonnet_h + clrloader_h)
hiddenimports += [
    # webview platforms
    'webview.platforms.winforms',
    'webview.platforms.edgechromium',
    # stdlib submodules Python 3.13 / PyInstaller may miss
    'urllib', 'urllib.request', 'urllib.error', 'urllib.parse',
    'urllib.response', 'urllib.robotparser',
    'http', 'http.client', 'http.server', 'http.cookiejar',
    'email', 'email.mime', 'email.mime.text',
    'email.mime.multipart', 'email.mime.base', 'email.encoders',
    # backend routes
    'backend.app.api.routes.health',
    'backend.app.api.routes.dashboard',
    'backend.app.api.routes.incidents',
    'backend.app.api.routes.notifications',
    'backend.app.api.routes.mitre',
    'backend.app.api.routes.threat_intel',
    'backend.app.api.routes.investigation',
    'backend.app.api.routes.live_monitoring',
    'tools.generate_logs',
]

a = Analysis(
    ['launcher.py'],
    pathex=[venv_sp],
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[
        os.path.join(venv_sp, 'webview', '__pyinstaller'),
        os.path.join(venv_sp, 'pythonnet', '_pyinstaller'),
    ],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='LogHawk AI',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=False,
    upx_exclude=[],
    name='LogHawk AI',
)
