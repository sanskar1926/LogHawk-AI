import os
import sys
import subprocess
import shutil

PROJECT_ROOT = os.path.abspath(os.path.dirname(__file__))

def run_command(command, cwd=PROJECT_ROOT):
    print(f"Running: {command} in {cwd}")
    result = subprocess.run(command, cwd=cwd, shell=True)
    if result.returncode != 0:
        print(f"Command failed with exit code {result.returncode}")
        sys.exit(result.returncode)

def main():
    print("--- LogHawk AI Build Process ---")
    
    # 1. Build React Frontend
    frontend_dir = os.path.join(PROJECT_ROOT, "frontend")
    print("\n[1/3] Building React Frontend...")
    run_command("npm run build", cwd=frontend_dir)
    
    # 2. Cleanup old builds
    print("\n[2/3] Cleaning up old builds...")
    dist_dir = os.path.join(PROJECT_ROOT, "dist")
    build_dir = os.path.join(PROJECT_ROOT, "build")
    if os.path.exists(dist_dir):
        shutil.rmtree(dist_dir)
    if os.path.exists(build_dir):
        shutil.rmtree(build_dir)
        
    # 3. Package with PyInstaller
    # We use PyInstaller to package launcher.py, backend folder, frontend/dist, and frontend/startup.html
    # We need to make sure Uvicorn and FastAPI dependencies are included
    print("\n[3/3] Packaging with PyInstaller...")
    
    pyinstaller_cmd = [
        r".venv\Scripts\python.exe",
        "-m", "PyInstaller",
        "--name=\"LogHawk AI\"",
        "--icon=NONE", # Can add an icon later
        "--add-data=backend;backend",
        "--add-data=frontend/dist;frontend/dist",
        "--add-data=frontend/startup.html;frontend",
        # Ensure hidden imports for uvicorn/fastapi are included
        "--hidden-import=uvicorn.logging",
        "--hidden-import=uvicorn.loops",
        "--hidden-import=uvicorn.loops.auto",
        "--hidden-import=uvicorn.protocols",
        "--hidden-import=uvicorn.protocols.http",
        "--hidden-import=uvicorn.protocols.http.auto",
        "--hidden-import=uvicorn.protocols.websockets",
        "--hidden-import=uvicorn.protocols.websockets.auto",
        "--hidden-import=uvicorn.lifespan",
        "--hidden-import=uvicorn.lifespan.on",
        "--hidden-import=backend.app.api.routes.health",
        "--hidden-import=backend.app.api.routes.dashboard",
        "--hidden-import=backend.app.api.routes.incidents",
        "--hidden-import=backend.app.api.routes.notifications",
        "--hidden-import=backend.app.api.routes.mitre",
        "--hidden-import=backend.app.api.routes.threat_intel",
        "--hidden-import=backend.app.api.routes.investigation",
        "--hidden-import=backend.app.api.routes.live_monitoring",
        "launcher.py"
    ]
    
    run_command(" ".join(pyinstaller_cmd))
    
    print("\n--- Build Complete! ---")
    print(f"Executable is located at: {os.path.join(dist_dir, 'LogHawk AI', 'LogHawk AI.exe')}")

if __name__ == "__main__":
    main()
