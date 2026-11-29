#pragma once

#include "CoreMinimal.h"
#include "Engine/DataTable.h"
#include "LNContentTypes.generated.h"

/** The two difficulty bands. Both play the same levels; Scientist adds optional content. */
UENUM(BlueprintType)
enum class ELNAgeBand : uint8
{
	All,
	Explorer,  // ages 6 to 9: more hints, shorter text
	Scientist  // ages 10 to 14: extra discoveries and reasoning questions
};

/** The four cast members. Kept as an enum so dialogue rows cannot name a character that doesn't exist. */
UENUM(BlueprintType)
enum class ELNSpeaker : uint8
{
	Luna,
	Nova,
	Orbit,
	Cosmo
};

/** One objective inside an episode. Imported from Content/Data/DT_Objectives.json. */
USTRUCT(BlueprintType)
struct LUNANOVA_API FLNObjectiveRow : public FTableRowBase
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadOnly) FName EpisodeId;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) int32 Order = 0;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) FText Title;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) FText ShortLabel;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) ELNSpeaker Speaker = ELNSpeaker::Luna;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, meta = (MultiLine = true)) FText StoryLine;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, meta = (MultiLine = true)) FText Task;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, meta = (MultiLine = true)) FText Hint;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) FName UnlocksDiscovery;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) FText Badge;
};

/** One journal entry. Every row must carry the NASA, ESA or IAU page its fact was checked against. */
USTRUCT(BlueprintType)
struct LUNANOVA_API FLNDiscoveryRow : public FTableRowBase
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadOnly) FName EpisodeId;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) FText Title;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, meta = (MultiLine = true)) FText Fact;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) FString SourceUrl;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) ELNAgeBand AgeBand = ELNAgeBand::All;
};

/** A "report to Captain Cosmo" question, asked only at the end of a mission. */
USTRUCT(BlueprintType)
struct LUNANOVA_API FLNReportQuestionRow : public FTableRowBase
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadOnly) FText Topic;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, meta = (MultiLine = true)) FText Prompt;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) TArray<FText> Options;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) int32 CorrectIndex = 0;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, meta = (MultiLine = true)) FText Hint;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, meta = (MultiLine = true)) FText Explanation;
	UPROPERTY(EditAnywhere, BlueprintReadOnly) ELNAgeBand AgeBand = ELNAgeBand::Scientist;
};
