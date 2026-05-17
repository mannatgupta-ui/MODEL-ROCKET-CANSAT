@echo off
echo ==========================================
echo INSTALLING PYTHON BACKEND DEPENDENCIES...
echo ==========================================
pip install -r requirements.txt

echo.
echo ==========================================
echo INSTALLING FRONTEND UI DEPENDENCIES...
echo ==========================================
cd ui
call npm install
cd ..

echo.
echo ==========================================
echo ALL PACKAGES INSTALLED SUCCESSFULLY!
echo ==========================================
pause
