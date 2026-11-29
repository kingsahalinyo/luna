#include "Core/LNGameMode.h"
#include "Gameplay/LNPlayerCharacter.h"
#include "Progression/LNMissionSubsystem.h"
#include "Engine/GameInstance.h"

ALNGameMode::ALNGameMode()
{
	DefaultPawnClass = ALNPlayerCharacter::StaticClass();
}

void ALNGameMode::BeginPlay()
{
	Super::BeginPlay();
	if (!EpisodeId.IsNone())
	{
		GetGameInstance()->GetSubsystem<ULNMissionSubsystem>()->StartEpisode(EpisodeId);
	}
}
