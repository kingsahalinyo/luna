#include "Progression/LNMissionSubsystem.h"
#include "Progression/LNProgressionSubsystem.h"
#include "Core/LNGameSettings.h"
#include "Engine/DataTable.h"
#include "Engine/GameInstance.h"
#include "LunaNova.h"

void ULNMissionSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Collection.InitializeDependency<ULNProgressionSubsystem>();
	Super::Initialize(Collection);

	const ULNGameSettings* Settings = GetDefault<ULNGameSettings>();
	ObjectivesTable = Settings->ObjectivesTable.LoadSynchronous();
	DiscoveriesTable = Settings->DiscoveriesTable.LoadSynchronous();
	if (!ObjectivesTable || !DiscoveriesTable)
	{
		UE_LOG(LogLunaNova, Warning, TEXT("Mission tables are not set in Project Settings > Game > Luna Nova"));
	}
}

void ULNMissionSubsystem::SetTablesForTesting(UDataTable* Objectives, UDataTable* Discoveries)
{
	ObjectivesTable = Objectives;
	DiscoveriesTable = Discoveries;
}

bool ULNMissionSubsystem::StartEpisode(FName EpisodeId)
{
	ActiveObjectives.Reset();
	ActiveEpisode = NAME_None;
	if (!ObjectivesTable)
	{
		return false;
	}

	TArray<TPair<int32, FName>> Found;
	ObjectivesTable->ForeachRow<FLNObjectiveRow>(TEXT("StartEpisode"), [&](const FName& Key, const FLNObjectiveRow& Row)
	{
		if (Row.EpisodeId == EpisodeId)
		{
			Found.Emplace(Row.Order, Key);
		}
	});
	if (Found.IsEmpty())
	{
		UE_LOG(LogLunaNova, Warning, TEXT("Episode %s has no objectives"), *EpisodeId.ToString());
		return false;
	}

	Found.Sort([](const TPair<int32, FName>& A, const TPair<int32, FName>& B) { return A.Key < B.Key; });
	for (const TPair<int32, FName>& Pair : Found)
	{
		ActiveObjectives.Add(Pair.Value);
	}
	ActiveEpisode = EpisodeId;
	OnCurrentObjectiveChanged.Broadcast(GetCurrentObjective());
	return true;
}

bool ULNMissionSubsystem::GetObjective(FName ObjectiveId, FLNObjectiveRow& OutRow) const
{
	const FLNObjectiveRow* Row = ObjectivesTable ? ObjectivesTable->FindRow<FLNObjectiveRow>(ObjectiveId, TEXT("GetObjective"), false) : nullptr;
	if (Row)
	{
		OutRow = *Row;
	}
	return Row != nullptr;
}

bool ULNMissionSubsystem::GetDiscovery(FName DiscoveryId, FLNDiscoveryRow& OutRow) const
{
	const FLNDiscoveryRow* Row = DiscoveriesTable ? DiscoveriesTable->FindRow<FLNDiscoveryRow>(DiscoveryId, TEXT("GetDiscovery"), false) : nullptr;
	if (Row)
	{
		OutRow = *Row;
	}
	return Row != nullptr;
}

FName ULNMissionSubsystem::GetCurrentObjective() const
{
	const ULNProgressionSubsystem* Progression = GetGameInstance()->GetSubsystem<ULNProgressionSubsystem>();
	for (const FName& Id : ActiveObjectives)
	{
		if (!Progression->IsObjectiveComplete(ActiveEpisode, Id))
		{
			return Id;
		}
	}
	return NAME_None;
}

bool ULNMissionSubsystem::CompleteObjective(FName ObjectiveId)
{
	if (!ActiveObjectives.Contains(ObjectiveId))
	{
		UE_LOG(LogLunaNova, Warning, TEXT("Objective %s is not part of episode %s"), *ObjectiveId.ToString(), *ActiveEpisode.ToString());
		return false;
	}

	FLNObjectiveRow Row;
	GetObjective(ObjectiveId, Row);
	const FName BadgeId = Row.Badge.IsEmpty() ? NAME_None : FName(*Row.Badge.ToString());

	ULNProgressionSubsystem* Progression = GetGameInstance()->GetSubsystem<ULNProgressionSubsystem>();
	if (!Progression->CompleteObjective(ActiveEpisode, ObjectiveId, Row.UnlocksDiscovery, BadgeId))
	{
		return false;
	}

	OnObjectiveCompleted.Broadcast(ObjectiveId);
	OnCurrentObjectiveChanged.Broadcast(GetCurrentObjective());
	return true;
}
