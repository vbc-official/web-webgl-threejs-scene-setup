<#
.SYNOPSIS
PowerShell runner for standalone skill repository web-webgl-threejs-scene-setup.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/web-webgl-threejs-scene-setup'
)

$ErrorActionPreference = 'Stop'
$SkillId = '023'
$SkillSlug = 'web-webgl-threejs-scene-setup'
$RepoUrl = 'https://github.com/vbc-official/web-webgl-threejs-scene-setup.git'

$RequiredInputs = @(
    @{ Field = '3D Scene & Asset Specs'; Detail = 'Model format (`.glb`/`.gltf`), polycount, texture sizes, lighting/HDRI needs, and camera controls.' },
    @{ Field = 'Integration Stack'; Detail = 'Vanilla Three.js, React Three Fiber (`@react-three/fiber`), or `<model-viewer>`, plus SSR framework.' },
    @{ Field = 'Performance Budget'; Detail = 'Target mobile FPS (30-60fps), max asset download size, and draw-call budget.' },
    @{ Field = 'Fallback & Accessibility Policy'; Detail = 'Static poster image, reduced-motion behavior, and keyboard camera controls.' }
)
$Checklist = @(
    'Lazy-loaded, SSR-safe 3D viewer component with sized 2D poster fallback.',
    'Compressed `.glb` (Draco/Meshopt + KTX2) asset pipeline.',
    'Visibility-throttled render loop, capped pixel ratio, and `webglcontextlost` handling.',
    'Complete scene/GPU resource disposal verified across mount/unmount cycles.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Performant 3D Web Embeds and Shader Fallbacks'
            Category = 'Frontend & Web Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
