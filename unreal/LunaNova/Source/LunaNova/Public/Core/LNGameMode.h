#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "LNGameMode.generated.h"

/** Default game mode. Each level's World Settings may point at a Blueprint child with level-specific HUD. */
UCLASS()
class LUNANOVA_API ALNGameMode : public AGameModeBase
{
	GENERATED_BODY()

public:
	ALNGameMode();

	/** Episode started when this level loads, for example E1 on the lunar surface. None in the hub. */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Luna Nova") FName EpisodeId;

protected:
	virtual void BeginPlay() override;
};
