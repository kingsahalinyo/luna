#pragma once

#include "CoreMinimal.h"
#include "GameFramework/SaveGame.h"
#include "Data/LNContentTypes.h"
#include "LNSaveGame.generated.h"

/** Progress through one episode. */
USTRUCT(BlueprintType)
struct LUNANOVA_API FLNEpisodeProgress
{
	GENERATED_BODY()

	/** Objective row names the player has finished, for example E1_O3. */
	UPROPERTY(SaveGame, BlueprintReadOnly) TSet<FName> CompletedObjectives;
	UPROPERTY(SaveGame, BlueprintReadOnly) bool bCompleted = false;
	UPROPERTY(SaveGame, BlueprintReadOnly) bool bIntroSeen = false;
};

/** Player-facing options. Kept in the save so each child's slot keeps their own settings. */
USTRUCT(BlueprintType)
struct LUNANOVA_API FLNPlayerSettings
{
	GENERATED_BODY()

	UPROPERTY(SaveGame, BlueprintReadWrite, meta = (ClampMin = 0, ClampMax = 1)) float MusicVolume = 0.7f;
	UPROPERTY(SaveGame, BlueprintReadWrite, meta = (ClampMin = 0, ClampMax = 1)) float DialogueVolume = 1.0f;
	UPROPERTY(SaveGame, BlueprintReadWrite, meta = (ClampMin = 0, ClampMax = 1)) float EffectsVolume = 0.8f;
	UPROPERTY(SaveGame, BlueprintReadWrite) bool bSubtitles = true;
	UPROPERTY(SaveGame, BlueprintReadWrite, meta = (ClampMin = 1, ClampMax = 2)) float TextScale = 1.0f;
	UPROPERTY(SaveGame, BlueprintReadWrite) ELNAgeBand AgeBand = ELNAgeBand::Explorer;
	UPROPERTY(SaveGame, BlueprintReadWrite) bool bReduceMotion = false;
};

/**
 * One save slot. Holds no personal data: the explorer name is optional, stays on the device,
 * and is never sent anywhere.
 */
UCLASS()
class LUNANOVA_API ULNSaveGame : public USaveGame
{
	GENERATED_BODY()

public:
	static constexpr int32 CurrentVersion = 1;

	UPROPERTY(SaveGame) int32 Version = CurrentVersion;
	UPROPERTY(SaveGame) FString ExplorerName;
	UPROPERTY(SaveGame) FDateTime LastPlayed;
	UPROPERTY(SaveGame) FName CurrentEpisode;
	UPROPERTY(SaveGame) TMap<FName, FLNEpisodeProgress> Episodes;
	UPROPERTY(SaveGame) TSet<FName> Discoveries;
	UPROPERTY(SaveGame) TSet<FName> Badges;
	UPROPERTY(SaveGame) TSet<FName> Collectibles;
	UPROPERTY(SaveGame) FLNPlayerSettings Settings;
};
