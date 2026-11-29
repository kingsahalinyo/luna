#include "Misc/AutomationTest.h"

#if WITH_DEV_AUTOMATION_TESTS

#include "Data/LNContentTypes.h"
#include "Data/LNEpisodeDefinition.h"
#include "Engine/DataTable.h"
#include "Engine/GameInstance.h"
#include "Progression/LNMissionSubsystem.h"
#include "Progression/LNProgressionSubsystem.h"
#include "Progression/LNSaveGame.h"

// Run in the editor: Tools > Session Frontend > Automation, filter "LunaNova".
// Or headless: UnrealEditor-Cmd LunaNova.uproject -ExecCmds="Automation RunTests LunaNova; Quit" -unattended -nullrhi

namespace LNTest
{
	/** A progression subsystem on an in-memory save, so tests never touch real slots. */
	static ULNProgressionSubsystem* MakeProgression(UGameInstance* GI)
	{
		ULNProgressionSubsystem* P = GI->GetSubsystem<ULNProgressionSubsystem>();
		P->SetSaveForTesting(NewObject<ULNSaveGame>(GI));
		return P;
	}

	static UGameInstance* MakeGameInstance()
	{
		UGameInstance* GI = NewObject<UGameInstance>(GetTransientPackage());
		GI->AddToRoot();
		GI->Init();
		return GI;
	}

	static void Release(UGameInstance* GI)
	{
		GI->Shutdown();
		GI->RemoveFromRoot();
	}
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FLNObjectiveStarsTest, "LunaNova.Progression.ObjectivesGiveStarsOnce",
	EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)
bool FLNObjectiveStarsTest::RunTest(const FString& Parameters)
{
	UGameInstance* GI = LNTest::MakeGameInstance();
	ULNProgressionSubsystem* P = LNTest::MakeProgression(GI);

	TestTrue(TEXT("First completion counts"), P->CompleteObjective("E1", "E1_O1", "E1_D1", "MoonSpotter"));
	TestFalse(TEXT("Repeat completion is ignored"), P->CompleteObjective("E1", "E1_O1", "E1_D1", "MoonSpotter"));
	TestEqual(TEXT("One star"), P->GetStars("E1"), 1);
	TestTrue(TEXT("Discovery unlocked"), P->HasDiscovery("E1_D1"));
	TestFalse(TEXT("Episode not yet complete"), P->IsEpisodeComplete("E1"));

	for (int32 i = 2; i <= 5; ++i)
	{
		P->CompleteObjective("E1", FName(*FString::Printf(TEXT("E1_O%d"), i)), NAME_None, NAME_None);
	}
	TestEqual(TEXT("Five stars"), P->GetStars("E1"), 5);
	TestTrue(TEXT("Episode complete after five"), P->IsEpisodeComplete("E1"));
	TestEqual(TEXT("Total stars"), P->GetTotalStars(), 5);
	TestFalse(TEXT("Empty ids rejected"), P->CompleteObjective(NAME_None, "X", NAME_None, NAME_None));

	LNTest::Release(GI);
	return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FLNUnlockTest, "LunaNova.Progression.EpisodesUnlockInOrder",
	EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)
bool FLNUnlockTest::RunTest(const FString& Parameters)
{
	UGameInstance* GI = LNTest::MakeGameInstance();
	ULNProgressionSubsystem* P = LNTest::MakeProgression(GI);

	ULNEpisodeDefinition* E1 = NewObject<ULNEpisodeDefinition>();
	E1->EpisodeId = "E1";
	ULNEpisodeDefinition* E2 = NewObject<ULNEpisodeDefinition>();
	E2->EpisodeId = "E2";
	E2->RequiresEpisode = "E1";

	TestTrue(TEXT("Episode 1 open from the start"), P->IsEpisodeUnlocked(E1));
	TestFalse(TEXT("Episode 2 locked"), P->IsEpisodeUnlocked(E2));
	for (int32 i = 1; i <= 5; ++i)
	{
		P->CompleteObjective("E1", FName(*FString::Printf(TEXT("E1_O%d"), i)), NAME_None, NAME_None);
	}
	TestTrue(TEXT("Episode 2 opens after Episode 1"), P->IsEpisodeUnlocked(E2));
	TestFalse(TEXT("Null episode is never unlocked"), P->IsEpisodeUnlocked(nullptr));

	LNTest::Release(GI);
	return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FLNSettingsClampTest, "LunaNova.Progression.SettingsAreClamped",
	EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)
bool FLNSettingsClampTest::RunTest(const FString& Parameters)
{
	UGameInstance* GI = LNTest::MakeGameInstance();
	ULNProgressionSubsystem* P = LNTest::MakeProgression(GI);

	FLNPlayerSettings S;
	S.MusicVolume = 3.f;
	S.EffectsVolume = -1.f;
	S.TextScale = 9.f;
	P->SetSettings(S);
	TestEqual(TEXT("Music clamped"), P->GetSettings().MusicVolume, 1.f);
	TestEqual(TEXT("Effects clamped"), P->GetSettings().EffectsVolume, 0.f);
	TestEqual(TEXT("Text scale clamped"), P->GetSettings().TextScale, 2.f);

	LNTest::Release(GI);
	return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FLNMissionOrderTest, "LunaNova.Mission.ObjectivesFollowTableOrder",
	EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)
bool FLNMissionOrderTest::RunTest(const FString& Parameters)
{
	UGameInstance* GI = LNTest::MakeGameInstance();
	LNTest::MakeProgression(GI);
	ULNMissionSubsystem* M = GI->GetSubsystem<ULNMissionSubsystem>();

	UDataTable* Objectives = NewObject<UDataTable>();
	Objectives->RowStruct = FLNObjectiveRow::StaticStruct();
	FLNObjectiveRow Second; Second.EpisodeId = "E1"; Second.Order = 2; Second.UnlocksDiscovery = "E1_D2";
	FLNObjectiveRow First; First.EpisodeId = "E1"; First.Order = 1; First.UnlocksDiscovery = "E1_D1";
	FLNObjectiveRow Other; Other.EpisodeId = "E2"; Other.Order = 1;
	Objectives->AddRow("E1_O2", Second);
	Objectives->AddRow("E1_O1", First);
	Objectives->AddRow("E2_O1", Other);

	UDataTable* Discoveries = NewObject<UDataTable>();
	Discoveries->RowStruct = FLNDiscoveryRow::StaticStruct();
	M->SetTablesForTesting(Objectives, Discoveries);

	TestTrue(TEXT("Episode starts"), M->StartEpisode("E1"));
	TestEqual(TEXT("Only this episode's objectives"), M->GetObjectiveIds().Num(), 2);
	TestEqual(TEXT("Current is the lowest order"), M->GetCurrentObjective(), FName("E1_O1"));
	TestFalse(TEXT("Other episode's objective rejected"), M->CompleteObjective("E2_O1"));
	TestTrue(TEXT("Out-of-order completion allowed"), M->CompleteObjective("E1_O2"));
	TestEqual(TEXT("Current stays on the unfinished one"), M->GetCurrentObjective(), FName("E1_O1"));
	TestTrue(TEXT("Finish"), M->CompleteObjective("E1_O1"));
	TestEqual(TEXT("Nothing left"), M->GetCurrentObjective(), FName(NAME_None));
	TestFalse(TEXT("Unknown episode fails"), M->StartEpisode("E9"));

	LNTest::Release(GI);
	return true;
}

#endif
