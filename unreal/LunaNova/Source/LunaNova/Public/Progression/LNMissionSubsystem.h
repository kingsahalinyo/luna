#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Data/LNContentTypes.h"
#include "LNMissionSubsystem.generated.h"

class UDataTable;
class ULNEpisodeDefinition;

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FLNOnObjectiveChanged, FName, ObjectiveId);

/**
 * Runs the episode being played: which objective is current, what the HUD shows,
 * and passing completions to the progression subsystem. Objectives may be finished in any
 * order, so exploration is never blocked by a linear checklist.
 */
UCLASS()
class LUNANOVA_API ULNMissionSubsystem : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;

	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Mission") bool StartEpisode(FName EpisodeId);
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Mission") FName GetActiveEpisode() const { return ActiveEpisode; }

	/** Objectives of the active episode, sorted by Order. */
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Mission") TArray<FName> GetObjectiveIds() const { return ActiveObjectives; }
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Mission") bool GetObjective(FName ObjectiveId, FLNObjectiveRow& OutRow) const;

	/** First unfinished objective, or None when the episode is done. Drives the HUD tracker. */
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Mission") FName GetCurrentObjective() const;

	/** Called by interactables, puzzles and Blueprints when the player finishes something. */
	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Mission") bool CompleteObjective(FName ObjectiveId);

	UFUNCTION(BlueprintPure, Category = "Luna Nova|Mission") bool GetDiscovery(FName DiscoveryId, FLNDiscoveryRow& OutRow) const;

	UPROPERTY(BlueprintAssignable) FLNOnObjectiveChanged OnObjectiveCompleted;
	UPROPERTY(BlueprintAssignable) FLNOnObjectiveChanged OnCurrentObjectiveChanged;

	/** Lets automation tests inject tables without assets on disk. */
	void SetTablesForTesting(UDataTable* Objectives, UDataTable* Discoveries);

private:
	UPROPERTY() TObjectPtr<UDataTable> ObjectivesTable;
	UPROPERTY() TObjectPtr<UDataTable> DiscoveriesTable;

	FName ActiveEpisode;
	TArray<FName> ActiveObjectives;
};
