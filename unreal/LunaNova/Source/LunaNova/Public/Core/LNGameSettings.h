#pragma once

#include "CoreMinimal.h"
#include "Engine/DeveloperSettings.h"
#include "LNGameSettings.generated.h"

class UDataTable;
class ULNEpisodeDefinition;

/** Project Settings > Game > Luna Nova. Points the systems at their content tables. */
UCLASS(Config = Game, DefaultConfig, meta = (DisplayName = "Luna Nova"))
class LUNANOVA_API ULNGameSettings : public UDeveloperSettings
{
	GENERATED_BODY()

public:
	virtual FName GetCategoryName() const override { return TEXT("Game"); }

	/** Row type FLNObjectiveRow, imported from Content/Data/DT_Objectives.json. */
	UPROPERTY(Config, EditAnywhere, Category = "Content", meta = (RequiredAssetDataTags = "RowStructure=/Script/LunaNova.LNObjectiveRow"))
	TSoftObjectPtr<UDataTable> ObjectivesTable;

	/** Row type FLNDiscoveryRow, imported from Content/Data/DT_Discoveries.json. */
	UPROPERTY(Config, EditAnywhere, Category = "Content", meta = (RequiredAssetDataTags = "RowStructure=/Script/LunaNova.LNDiscoveryRow"))
	TSoftObjectPtr<UDataTable> DiscoveriesTable;

	/** Row type FLNReportQuestionRow, imported from Content/Data/DT_ReportQuestions.json. */
	UPROPERTY(Config, EditAnywhere, Category = "Content", meta = (RequiredAssetDataTags = "RowStructure=/Script/LunaNova.LNReportQuestionRow"))
	TSoftObjectPtr<UDataTable> ReportQuestionsTable;

	/** The five season-one episodes, in play order. */
	UPROPERTY(Config, EditAnywhere, Category = "Content")
	TArray<TSoftObjectPtr<ULNEpisodeDefinition>> Episodes;
};
