@echo off
rem these are the default locations for these tools on Windows
SET adb=%ANDROID_SDK_ROOT%\platform-tools\adb

rem idk why this one isn't found
SET emulator=%ANDROID_SDK_ROOT%\emulator\emulator

dotnet build -f net9.0-android
dotnet publish -f net9.0-android /p:AndroidPackageFormat=apk
start "" %emulator% -avd Pixel_9a -wipe-data

rem Wait until the Android framework reports it has finished booting
%adb% wait-for-device
echo Waiting for Android framework to finish booting...
for /L %%i in (1,1,150) do (
	%adb% shell getprop sys.boot_completed 2>nul | findstr /r /c:"1" >nul && goto :EMULATOR_BOOTED
	timeout /t 2 >nul
)
echo Emulator did not finish booting in time.
exit /b 1

:EMULATOR_BOOTED
echo Emulator boot complete. Installing APK...
%adb% install -r bin\Release\net9.0-android\publish\com.companyname.agdrone-Signed.apk