# The speed bench in Firefox, one world to a window, each window opened without taking the keyboard and put behind all others
# (the check skill, "Speed"). A minimised window would stop painting; one that is covered goes on, in this profile.
#   pwsh tools/bench.ps1 29 168            the worlds 29 and 168, this checkout
#   pwsh tools/bench.ps1 '29&sound=1'       world 29 with the sound on, unheard (any other word of bench.html goes the same way)
#   pwsh tools/bench.ps1 .old/:29 29       world 29 from a copy of older code in the folder .old/, then from this checkout
# The server must run (tools/serve.py); its port is in PORT, or 8765. A line for each run: the title bench.html ends with.
# Behind other windows a frame never reads under some 8.6 ms (found in step 63): for a world cheaper than that, let the window stand in front.
Add-Type @"
using System;using System.Runtime.InteropServices;
public class BenchWin{[DllImport("user32.dll")]public static extern bool SetWindowPos(IntPtr h,IntPtr after,int x,int y,int cx,int cy,uint f);
[DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int n);[DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();[DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);}
"@
$port = if ($env:PORT) { $env:PORT } else { 8765 }
$profile63 = Join-Path $env:TEMP 'landskip-bench-profile'; New-Item -ItemType Directory -Force $profile63 | Out-Null
'user_pref("widget.windows.window_occlusion_tracking.enabled", false);', 'user_pref("browser.shell.checkDefaultBrowser", false);', 'user_pref("browser.aboutwelcome.enabled", false);',
'user_pref("datareporting.policy.dataSubmissionEnabled", false);', 'user_pref("browser.sessionstore.resume_from_crash", false);',
'user_pref("media.autoplay.default", 0);', 'user_pref("media.autoplay.blocking_policy", 0);', 'user_pref("media.autoplay.block-webaudio", false);' | Set-Content (Join-Path $profile63 'user.js')
$firefox = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\firefox.exe' -ErrorAction SilentlyContinue).'(default)'
if (-not $firefox) { $firefox = 'C:\Program Files\Mozilla Firefox\firefox.exe' }
foreach ($run in $args) {
  $parts = "$run" -split ':', 2
  $folder = if ($parts.Count -gt 1) { $parts[0] } else { '' }
  $world = $parts[-1]
  $had = @(Get-Process firefox -ErrorAction SilentlyContinue | ForEach-Object Id)
  $front = [BenchWin]::GetForegroundWindow()
  Start-Process $firefox "-no-remote -profile `"$profile63`" -new-instance `"http://localhost:$port/$($folder)tools/bench.html?seeds=$world&still=1&mp=2.07`"" -WindowStyle Minimized
  $title = ''; $sent = $false; $mine = $null
  for ($i = 0; $i -lt 240; $i++) {
    Start-Sleep 1
    # Only the window opened with the bench's own profile is ours: one the owner opens meanwhile must not be moved, read or closed.
    $mine = Get-Process firefox -ErrorAction SilentlyContinue |
      Where-Object { $_.Id -notin $had -and $_.MainWindowHandle -ne 0 -and $_.CommandLine -match 'landskip-bench-profile' }
    if ($mine -and -not $sent) {
      # shown at its own size without being made the active window (4), then put at the bottom of the pile (1), not moved, not sized, not activated (0x13)
      foreach ($p in $mine) { [BenchWin]::ShowWindow($p.MainWindowHandle, 4) | Out-Null; [BenchWin]::SetWindowPos($p.MainWindowHandle, [IntPtr]1, 0, 0, 0, 0, 0x13) | Out-Null }
      if ([BenchWin]::GetForegroundWindow() -ne $front) { [BenchWin]::SetForegroundWindow($front) | Out-Null }
      $sent = $true
    }
    $title = ($mine | Select-Object -First 1).MainWindowTitle
    if ($title -like '*done*') { break }
  }
  "$(if ($folder) { $folder } else { 'here' }) $title"
  $mine | ForEach-Object { $_.CloseMainWindow() | Out-Null }
  Start-Sleep 5
}
