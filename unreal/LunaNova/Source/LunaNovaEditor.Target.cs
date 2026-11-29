using UnrealBuildTool;

public class LunaNovaEditorTarget : TargetRules
{
	public LunaNovaEditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.V5;
		IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_5;
		ExtraModuleNames.Add("LunaNova");
	}
}
