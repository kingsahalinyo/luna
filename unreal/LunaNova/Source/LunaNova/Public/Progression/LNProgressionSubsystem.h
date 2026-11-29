#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Progression/LNSaveGame.h"
#include "LNProgressionSubsystem.generated.h"

class ULNEpisodeDefinition;

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FLNOnDiscovery, FName, DiscoveryId);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FLNOnEpisodeCompleted, FName, EpisodeId);
DECLARE_DYNAMIC_MULTICAST_DELEGATE(FLNOnProgressLoaded);

/**
 * Owns the active save slot: stars, discoveries, badges, unlocks and settings.
 * Every change autosaves asynchronously, so a child can quit at any moment and keep progress.
 */
UCLASS()
class LUNANOVA_API ULNProgressionSubsystem : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	static constexpr int32 NumSlots = 3;
	static constexpr int32 ObjectivesPerEpisode = 5;

	virtual void Initialize(FSubsystemCollectionBase& Collection) override;

	/** Loads a slot, creating an empty one if none exists. Returns false only for a bad slot index. */
	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Save") bool LoadSlot(int32 SlotIndex);
	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Save") void StartNewGame(int32 SlotIndex, const FString& ExplorerName);
	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Save") void SaveNow();
	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Save") void DeleteSlot(int32 SlotIndex);
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Save") bool DoesSlotExist(int32 SlotIndex) const;
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Save") int32 GetActiveSlot() const { return ActiveSlot; }

	/** Marks an objective done. Returns true the first time, false if it was already done. */
	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Progress")
	bool CompleteObjective(FName EpisodeId, FName ObjectiveId, FName DiscoveryId, FName BadgeId);

	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Progress") void MarkIntroSeen(FName EpisodeId);
	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Progress") bool AddCollectible(FName CollectibleId);
	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Progress") bool UnlockDiscovery(FName DiscoveryId);

	UFUNCTION(BlueprintPure, Category = "Luna Nova|Progress") int32 GetStars(FName EpisodeId) const;
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Progress") int32 GetTotalStars() const;
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Progress") bool IsObjectiveComplete(FName EpisodeId, FName ObjectiveId) const;
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Progress") bool IsEpisodeComplete(FName EpisodeId) const;
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Progress") bool IsEpisodeUnlocked(const ULNEpisodeDefinition* Episode) const;
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Progress") bool HasDiscovery(FName DiscoveryId) const;
	UFUNCTION(BlueprintPure, Category = "Luna Nova|Progress") TArray<FName> GetDiscoveries() const;

	UFUNCTION(BlueprintPure, Category = "Luna Nova|Settings") FLNPlayerSettings GetSettings() const;
	UFUNCTION(BlueprintCallable, Category = "Luna Nova|Settings") void SetSettings(const FLNPlayerSettings& NewSettings);

	UPROPERTY(BlueprintAssignable) FLNOnDiscovery OnDiscovery;
	UPROPERTY(BlueprintAssignable) FLNOnEpisodeCompleted OnEpisodeCompleted;
	UPROPERTY(BlueprintAssignable) FLNOnProgressLoaded OnProgressLoaded;

	/** Exposed for automation tests. */
	ULNSaveGame* GetSaveForTesting() const { return Save; }
	void SetSaveForTesting(ULNSaveGame* InSave) { Save = InSave; bAutosave = false; }

private:
	static FString SlotName(int32 SlotIndex);
	static bool IsValidSlot(int32 SlotIndex) { return SlotIndex >= 0 && SlotIndex < NumSlots; }
	void MigrateIfNeeded(ULNSaveGame& InSave) const;
	void RequestAutosave();

	UPROPERTY() TObjectPtr<ULNSaveGame> Save;
	int32 ActiveSlot = INDEX_NONE;
	bool bAutosave = true;
};
