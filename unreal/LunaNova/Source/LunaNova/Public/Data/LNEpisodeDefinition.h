#pragma once

#include "CoreMinimal.h"
#include "Engine/DataAsset.h"
#include "LNEpisodeDefinition.generated.h"

class ULevelSequence;
class UWorld;

/**
 * Everything one episode needs: where it is played, its intro and outro cinematics,
 * and which episode must be finished first. Objectives live in the shared objectives table
 * and are matched by EpisodeId, so text is written in one place only.
 */
UCLASS(BlueprintType)
class LUNANOVA_API ULNEpisodeDefinition : public UPrimaryDataAsset
{
	GENERATED_BODY()

public:
	/** Matches FLNObjectiveRow::EpisodeId, for example E1. */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Episode") FName EpisodeId;
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Episode") int32 EpisodeNumber = 1;
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Episode") FText Title;
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Episode", meta = (MultiLine = true)) FText Synopsis;

	/** Episode that must be completed to unlock this one. None means unlocked from the start. */
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Episode") FName RequiresEpisode;

	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "World") TSoftObjectPtr<UWorld> Level;
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Cinematics") TSoftObjectPtr<ULevelSequence> IntroSequence;
	UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Cinematics") TSoftObjectPtr<ULevelSequence> OutroSequence;

	virtual FPrimaryAssetId GetPrimaryAssetId() const override
	{
		return FPrimaryAssetId(TEXT("LNEpisode"), EpisodeId);
	}
};
