# The speed bench in Firefox, one world to a window, each window opened without taking the keyboard and put behind all others
# (the check skill, "Speed"). A minimised window stops painting and is shown again; one that is covered goes on, in this profile.
#   pwsh tools/bench.ps1 29 168            the worlds 29 and 168, this checkout
#   pwsh tools/bench.ps1 '29&sound=1'       world 29 with the sound on, unheard (any other word of bench.html goes the same way)
#   pwsh tools/bench.ps1 .old/:29 29       world 29 from a copy of older code in the folder .old/ and from this checkout: old, new, new, old,
#                                          and then whether the two can be set side by side. Runs one asks for twice are run in the order given
# The server must run (tools/serve.py); its port is in PORT, or 8765. A line for each run: the title bench.html ends with.
# Behind other windows a frame never reads under some 8.6 ms (found in step 63): for a world cheaper than that, let the window stand in front.
# The whole of one call is one turn alone on this machine (turns.mjs): it may have to wait for other sessions, so start it in the background.
# What takes no turn (a browser, a game) is looked for before each run and during it, and a run it may have spoiled says NOT QUIET.
# On battery a frame takes some three times as long (kamchatka 723 50.6 ms for its 16.7, 2026-12-25): a run that was off mains, if only for a moment, says ON BATTERY.
$port = if ($env:PORT) { $env:PORT } else { 8765 }
if (-not $env:LANDSKIP_TURN) {
  try { Invoke-WebRequest "http://localhost:$port/tools/bench.html" -TimeoutSec 10 | Out-Null }
  catch { Write-Error "nothing serves tools/bench.html on port $port (tools/serve.py; PORT)"; exit 1 }
  & node (Join-Path $PSScriptRoot 'turns.mjs') alone "speed bench $args" -- (Get-Process -Id $PID).Path -NoProfile -File $PSCommandPath @args
  exit $LASTEXITCODE
}

Add-Type @"
using System;using System.Runtime.InteropServices;
public class BenchWin{[DllImport("user32.dll")]public static extern bool SetWindowPos(IntPtr h,IntPtr after,int x,int y,int cx,int cy,uint f);
[DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int n);[DllImport("user32.dll")]public static extern bool IsIconic(IntPtr h);[DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();[DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);
[DllImport("kernel32.dll")]static extern bool GetSystemTimes(out long idle,out long kernel,out long user);
// seconds all processors together have worked since the machine started (the kernel's time has the idle time in it)
[DllImport("kernel32.dll")]static extern bool GetSystemPowerStatus(byte[] status);
// the first byte: 0 off mains, 1 on mains, 255 not known (a machine without a battery)
public static bool OnBattery(){var s=new byte[12];return GetSystemPowerStatus(s)&&s[0]==0;}
public static double Busy(){long i,k,u;GetSystemTimes(out i,out k,out u);return (k+u-i)/1e7;}
[DllImport("kernel32.dll")]static extern IntPtr CreateJobObject(IntPtr a,string name);
[DllImport("kernel32.dll")]static extern bool SetInformationJobObject(IntPtr job,int kind,byte[] info,int size);
[DllImport("kernel32.dll")]static extern bool AssignProcessToJobObject(IntPtr job,IntPtr process);
static IntPtr job;
// a process that ends when this script does, however that ends: JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE (0x2000), the flags at byte 16 of the 144
public static bool Tie(IntPtr process){if(job==IntPtr.Zero){job=CreateJobObject(IntPtr.Zero,null);var info=new byte[144];info[17]=0x20;SetInformationJobObject(job,9,info,144);}
return AssignProcessToJobObject(job,process);}}
"@
# What others may use, in percent of the card and of all processors, before a run counts as not quiet. On 2026-12-23 a run beside nothing read 0 and 9 (a bench makes
# the system work as well), one beside the owner's Firefox 22 on the card, beside checks 44 to 100 on the processors
$quietCard = 10; $quietCores = 20
$patience = 180                     # seconds one call may wait for quiet, all its runs together
# What two runs of the same code may differ: 0.3 ms, or 4% of a dearer frame. Quiet and at one clock they gave 0.1 ms at 10 ms (step 28) and 0.8 at 24 ms (2026-12-23)
$marginLeast = 0.3; $marginPart = 0.04
$cores = [Environment]::ProcessorCount
[CultureInfo]::CurrentCulture = [CultureInfo]::InvariantCulture

# What every process has used so far, in seconds: of the processors, and of the card's 3D engine (a counter that only goes up)
function Read-Load {
  $load = @{ at = [DateTime]::UtcNow; busy = [BenchWin]::Busy(); cpu = @{}; card = @{}; name = @{} }
  foreach ($p in Get-Process) {
    $load.name[$p.Id] = $p.ProcessName
    if ($p.TotalProcessorTime) { $load.cpu[$p.Id] = $p.TotalProcessorTime.TotalSeconds }
  }
  Get-CimInstance Win32_PerfRawData_GPUPerformanceCounters_GPUEngine -Filter "Name like '%engtype_3D'" -Property Name, UtilizationPercentage -ErrorAction SilentlyContinue |
    ForEach-Object { if ($_.Name -match '^pid_(\d+)_') { $load.card[[int]$Matches[1]] += $_.UtilizationPercentage / 1e7 } }
  $load
}

# What others than the processes $own used between two readings: whether that is quiet, and in words who used most
function Compare-Load($from, $to, $own) {
  $seconds = ($to.at - $from.at).TotalSeconds
  $used = foreach ($what in 'card', 'cpu') {
    $whole = if ($what -eq 'card') { $seconds } else { $seconds * $cores }
    $to[$what].Keys | ForEach-Object {
      $before = if ($null -ne $from[$what][$_]) { $from[$what][$_] } else { 0 }
      [pscustomobject]@{ what = $what; own = $_ -in $own; name = $to.name[$_]; part = [Math]::Max(0, $to[$what][$_] - $before) / $whole * 100 }
    }
  }
  $sum = { param($list) ($list | Measure-Object part -Sum).Sum + 0 }
  $card = & $sum ($used | Where-Object { $_.what -eq 'card' -and -not $_.own })
  # from the whole machine's count: many processes do not show what they use, and some were gone before the second reading
  $processors = [Math]::Max(0, ($to.busy - $from.busy) / $seconds / $cores * 100 - (& $sum ($used | Where-Object { $_.what -eq 'cpu' -and $_.own })))
  $say = { param($what, $all)
    $named = @($used | Where-Object { $_.what -eq $what -and -not $_.own } | Group-Object name | ForEach-Object { [pscustomobject]@{ name = $_.Name; part = & $sum $_.Group } })
    $named += [pscustomobject]@{ name = 'ended or hidden'; part = $all - (& $sum $named) }
    $most = @($named | Where-Object part -ge 2 | Sort-Object part -Descending | Select-Object -First 3 | ForEach-Object { '{0} {1:0}' -f $_.name, $_.part })
    '{0:0}%{1}' -f $all, $(if ($most) { " ($($most -join ', '))" }) }
  [pscustomobject]@{ quiet = $card -le $quietCard -and $processors -le $quietCores; text = "card $(& $say 'card' $card), processors $(& $say 'cpu' $processors)" }
}

# The Firefox that has the bench's profile now, if any: not a second one can have it
function Get-BenchFirefox {
  Get-CimInstance Win32_Process -Filter "Name='firefox.exe'" | Where-Object { $_.CommandLine -match 'landskip-bench-profile' -and $_.CommandLine -notmatch '-contentproc' }
}

$profile63 = Join-Path $env:TEMP 'landskip-bench-profile'; New-Item -ItemType Directory -Force $profile63 | Out-Null
'user_pref("widget.windows.window_occlusion_tracking.enabled", false);', 'user_pref("browser.shell.checkDefaultBrowser", false);', 'user_pref("browser.aboutwelcome.enabled", false);',
'user_pref("datareporting.policy.dataSubmissionEnabled", false);', 'user_pref("browser.sessionstore.resume_from_crash", false);',
'user_pref("media.autoplay.default", 0);', 'user_pref("media.autoplay.blocking_policy", 0);', 'user_pref("media.autoplay.block-webaudio", false);' | Set-Content (Join-Path $profile63 'user.js')
$firefox = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\firefox.exe' -ErrorAction SilentlyContinue).'(default)'
if (-not $firefox) { $firefox = 'C:\Program Files\Mozilla Firefox\firefox.exe' }

# World by world; one that is asked of two copies of the code, once each, goes there and back: old, new, new, old
$asked = foreach ($run in $args) {
  $parts = "$run" -split ':', 2
  [pscustomobject]@{ folder = if ($parts.Count -gt 1) { $parts[0] } else { '' }; world = $parts[-1] }
}
$runs = @(foreach ($group in $asked | Group-Object world) {
  $group.Group
  $folders = @($group.Group.folder | Select-Object -Unique)
  if ($folders.Count -gt 1 -and $folders.Count -eq $group.Count) { $group.Group[($group.Count - 1)..0] }
})

$smi = (Get-Command nvidia-smi -ErrorAction SilentlyContinue).Source
$results = @()
$again = 2   # so many runs of one call are done again, because the owner used a page of Landskip meanwhile (aside.js)
$used = Join-Path $env:TEMP 'landskip-turns/painting'
for ($n = 0; $n -lt $runs.Count; $n++) {
  $run = $runs[$n]
  # A bench from a branch without the queue, or a window somebody left: two Firefoxes cannot have one profile, and it is not ours to close
  for ($i = 0; Get-BenchFirefox; $i++) {
    if ($i -eq 0) { 'waiting: a Firefox with the profile of the bench is open, and this bench did not open it' }
    if ($i -ge 300) { Write-Error 'that Firefox is still open after ten minutes: nothing more is measured'; exit 1 }
    Start-Sleep 2
  }
  for ($said = $false; ; $said = $true) {
    $from = Read-Load; Start-Sleep 4; $before = Compare-Load $from (Read-Load) @($PID)
    if ($before.quiet -or $patience -le 0) { break }
    if (-not $said) { "waiting for quiet, $patience seconds at the most: $($before.text)" }
    Start-Sleep 4; $patience -= 8
  }
  $had = @(Get-Process firefox -ErrorAction SilentlyContinue | ForEach-Object Id)
  $front = [BenchWin]::GetForegroundWindow()
  $from = Read-Load
  Start-Process $firefox "-no-remote -profile `"$profile63`" -new-instance `"http://localhost:$port/$($run.folder)tools/bench.html?seeds=$($run.world)&still=1&mp=2.07`"" -WindowStyle Minimized
  $title = ''; $sent = $false; $mine = $null; $clocks = @(); $battery = $false
  # Four minutes are ample for one world; each more in the same window (seeds=30,29,168) gets two more
  $limit = 120 + 120 * ($run.world -split '&')[0].Split(',').Count
  for ($i = 0; $i -lt $limit; $i++) {
    Start-Sleep 1
    # Only the window opened with the bench's own profile is ours: one the owner opens meanwhile must not be moved, read or closed.
    $mine = Get-Process firefox -ErrorAction SilentlyContinue |
      Where-Object { $_.Id -notin $had -and $_.MainWindowHandle -ne 0 -and $_.CommandLine -match 'landskip-bench-profile' }
    if ($mine -and -not $sent) {
      # shown at its own size without being made the active window (4), then put at the bottom of the pile (1), not moved, not sized, not activated (0x13)
      foreach ($p in $mine) {
        [BenchWin]::ShowWindow($p.MainWindowHandle, 4) | Out-Null; [BenchWin]::SetWindowPos($p.MainWindowHandle, [IntPtr]1, 0, 0, 0, 0, 0x13) | Out-Null
        [BenchWin]::Tie($p.Handle) | Out-Null
      }
      if ([BenchWin]::GetForegroundWindow() -ne $front) { [BenchWin]::SetForegroundWindow($front) | Out-Null }
      $sent = $true
    }
    # A minimised window stops painting and its bench would never end: shown again behind the others, as at the start
    foreach ($p in $mine | Where-Object { [BenchWin]::IsIconic($_.MainWindowHandle) }) {
      [BenchWin]::ShowWindow($p.MainWindowHandle, 4) | Out-Null; [BenchWin]::SetWindowPos($p.MainWindowHandle, [IntPtr]1, 0, 0, 0, 0, 0x13) | Out-Null
    }
    $title = ($mine | Select-Object -First 1).MainWindowTitle
    $battery = $battery -or [BenchWin]::OnBattery()
    if ($title -like '*done*') { break }
    # The card sets its own clock, and the same frame costs twice as much at 855 MHz as at 1900: read once the world is painted on (40 s)
    if ($i -gt 40 -and $i % 4 -eq 0 -and $smi) { $clocks += [int](& $smi --query-gpu=clocks.gr --format=csv,noheader,nounits) }
  }
  $own = @($PID) + @($mine | ForEach-Object Id)
  $own += @(Get-CimInstance Win32_Process -Filter "Name='firefox.exe'" | Where-Object ParentProcessId -in $own | ForEach-Object { [int]$_.ProcessId })
  $during = Compare-Load $from (Read-Load) $own
  $disturbed = (Test-Path $used) -and (Get-Item $used).LastWriteTimeUtc -gt $from.at
  $quiet = $before.quiet -and $during.quiet -and -not $disturbed -and -not $battery
  $name = if ($run.folder) { $run.folder } else { 'here' }
  $clock = $clocks | Measure-Object -Minimum -Maximum
  "$name $title | card at $($clock.Minimum) to $($clock.Maximum) MHz | $(if ($battery) { 'ON BATTERY' } elseif ($quiet) { 'quiet' } else { 'NOT QUIET' }), used by others before it: $($before.text); during it: $($during.text)$(if ($disturbed) { '. A page of Landskip was in use' })"
  # one figure to a run, or there is nothing to set side by side
  $figures = [regex]::Matches("$title", '([\d.]+)ms (?:fps|dearest)')
  $results += [pscustomobject]@{ name = $name; world = $run.world; quiet = $quiet; ms = if ($figures.Count -eq 1) { [double]$figures[0].Groups[1].Value } }
  $mine | ForEach-Object { $_.CloseMainWindow() | Out-Null }
  Start-Sleep 5
  if ($disturbed -and $again -gt 0) { 'that run does not count and is done again'; $results = @($results | Select-Object -SkipLast 1); $again--; $n-- }
}

# Whether the figures can be believed: two runs of the same code must agree
foreach ($world in $results | Group-Object world | Where-Object Count -gt 1) {
  if ($world.Group.Where({ $null -eq $_.ms })) { "$($world.Name): not judged, not every run gave one figure"; continue }
  $versions = @($world.Group | Group-Object name | ForEach-Object {
      $ms = $_.Group.ms | Measure-Object -Average -Minimum -Maximum
      [pscustomobject]@{ name = $_.Name; mean = $ms.Average; apart = $ms.Maximum - $ms.Minimum; text = "$($_.Name) $(($_.Group.ms | ForEach-Object { '{0:0.0}' -f $_ }) -join ' and ')" }
    })
  $verdict = "$($world.Name): $($versions.text -join ', ') ms"
  $apart = ($versions.apart | Measure-Object -Maximum).Maximum
  $margin = [Math]::Max($marginLeast, $marginPart * ($versions.mean | Measure-Object -Minimum).Minimum)
  if ($apart -gt $margin + 0.001) { $verdict += '. NOT RELIABLE: the same code differs by {0:0.0} ms, more than {1:0.0}. Measure again' -f $apart, $margin }
  elseif ($versions.Count -eq 2) {
    $more = $versions[1].mean - $versions[0].mean
    $verdict += if ([Math]::Abs($more) -le $margin) { '. No difference that can be told ({0:+0.0;-0.0;0.0} ms)' -f $more } else { '. {0} costs {1:0.0} ms {2}' -f $versions[1].name, [Math]::Abs($more), $(if ($more -gt 0) { 'more' } else { 'less' }) }
  }
  if ($world.Group.Where({ -not $_.quiet })) { $verdict += '. The machine was not quiet' }
  $verdict
}
