# Whether a seed gives the same world in Firefox as elsewhere: opens tools/same.html in a Firefox of its own (a profile of its own, so
# it stands beside a speed bench's), behind all other windows and without taking the keyboard, and prints the title it ends with.
#   pwsh tools/same.ps1 1-60              the mark over the worlds 1 to 60
#   pwsh tools/same.ps1 '29&parts=1'      any other word of same.html goes the same way
# Set that line beside what another browser gives for the same address (the pane: document.title). The server must run (PORT, or 8765).
# It makes worlds and paints nothing: it needs no turn (turns.mjs), but beside heavy work it takes longer.
$port = if ($env:PORT) { $env:PORT } else { 8765 }
$seeds = if ($args.Count) { $args[0] } else { '1-60' }
# another page of tools/ that ends its title with "<its name>: done" goes the same way: pwsh tools/same.ps1 'seeds=358&at=25&name=before' look
$page = if ($args.Count -gt 1) { $args[1] } else { 'same' }
$query = if ($page -eq 'same') { "seeds=$seeds" } else { $seeds }

Add-Type @"
using System;using System.Runtime.InteropServices;
public class SameWin{[DllImport("user32.dll")]public static extern bool SetWindowPos(IntPtr h,IntPtr after,int x,int y,int cx,int cy,uint f);
[DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int n);[DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();
[DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);}
"@

$profile = Join-Path $env:TEMP 'landskip-same-profile'; New-Item -ItemType Directory -Force $profile | Out-Null
'user_pref("widget.windows.window_occlusion_tracking.enabled", false);', 'user_pref("browser.shell.checkDefaultBrowser", false);',
'user_pref("browser.aboutwelcome.enabled", false);', 'user_pref("datareporting.policy.dataSubmissionEnabled", false);',
'user_pref("browser.sessionstore.resume_from_crash", false);' | Set-Content (Join-Path $profile 'user.js')
$firefox = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\firefox.exe' -ErrorAction SilentlyContinue).'(default)'
if (-not $firefox) { $firefox = 'C:\Program Files\Mozilla Firefox\firefox.exe' }

$had = @(Get-Process firefox -ErrorAction SilentlyContinue | ForEach-Object Id)
$front = [SameWin]::GetForegroundWindow()
Start-Process $firefox "-no-remote -profile `"$profile`" -new-instance `"http://localhost:$port/tools/$page.html?$query`"" -WindowStyle Minimized
$title = ''; $sent = $false; $mine = $null
for ($i = 0; $i -lt 600; $i++) {
  Start-Sleep 1
  # only the window opened with this profile is ours: one the owner has open must not be moved, read or closed
  $mine = Get-Process firefox -ErrorAction SilentlyContinue |
    Where-Object { $_.Id -notin $had -and $_.MainWindowHandle -ne 0 -and $_.CommandLine -match 'landskip-same-profile' }
  if ($mine -and -not $sent) {
    # shown without being made the active window (4), then put at the bottom of the pile (1), not moved, not sized, not activated (0x13):
    # a minimised window would run its timers once a second
    foreach ($p in $mine) {
      [SameWin]::ShowWindow($p.MainWindowHandle, 4) | Out-Null; [SameWin]::SetWindowPos($p.MainWindowHandle, [IntPtr]1, 0, 0, 0, 0, 0x13) | Out-Null
    }
    if ([SameWin]::GetForegroundWindow() -ne $front) { [SameWin]::SetForegroundWindow($front) | Out-Null }
    $sent = $true
  }
  $title = ($mine | Select-Object -First 1).MainWindowTitle
  if ($title -like "${page}: done*") { break }
}
if ($title -like "${page}: done*") { $title -replace ' . Mozilla Firefox.*$', '' } else { Write-Error "no mark after ten minutes; the title was: $title" }
$mine | ForEach-Object { $_.CloseMainWindow() | Out-Null }
