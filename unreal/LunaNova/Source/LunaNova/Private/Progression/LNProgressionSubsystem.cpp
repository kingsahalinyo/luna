#include "Progression/LNProgressionSubsystem.h"
#include "Data/LNEpisodeDefinition.h"
#include "Kismet/GameplayStatics.h"
#include "LunaNova.h"

void ULNProgressionSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	// Start with an in-memory save so every query is safe before the menu picks a slot.
	Save = NewObject<ULNSaveGame>(this);
}

FString ULNProgressionSubsystem::SlotName(int32 SlotIndex)
{
	return FString::Printf(TEXT("Explorer_%d"), SlotIndex);
}

bool ULNProgressionSubsystem::DoesSlotExist(int32 SlotIndex) const
{
	return IsValidSlot(SlotIndex) && UGameplayStatics::DoesSaveGameExist(SlotName(SlotIndex), 0);
}

bool ULNProgressionSubsystem::LoadSlot(int32 SlotIndex)
{
	if (!IsValidSlot(SlotIndex))
	{
		UE_LOG(LogLunaNova, Warning, TEXT("LoadSlot: slot %d is out of range"), SlotIndex);
		return false;
	}

	ULNSaveGame* Loaded = nullptr;
	if (DoesSlotExist(SlotIndex))
	{
		Loaded = Cast<ULNSaveGame>(UGameplayStatics::LoadGameFromSlot(SlotName(SlotIndex), 0));
		if (!Loaded)
		{
			// A corrupt or foreign file should never block a child from playing. Keep it aside and start fresh.
			UE_LOG(LogLunaNova, Error, TEXT("Slot %d could not be read; starting a new save"), SlotIndex);
		}
	}

	Save = Loaded ? Loaded : Cast<ULNSaveGame>(UGameplayStatics::CreateSaveGameObject(ULNSaveGame::StaticClass()));
	MigrateIfNeeded(*Save);
	ActiveSlot = SlotIndex;
	bAutosave = true;
	OnProgressLoaded.Broadcast();
	return true;
}

void ULNProgressionSubsystem::StartNewGame(int32 SlotIndex, const FString& ExplorerName)
{
	if (!IsValidSlot(SlotIndex))
	{
		return;
	}
	Save = Cast<ULNSaveGame>(UGameplayStatics::CreateSaveGameObject(ULNSaveGame::StaticClass()));
	// Names are optional and capped; they are only shown on the certificate.
	Save->ExplorerName = ExplorerName.Left(24).TrimStartAndEnd();
	ActiveSlot = SlotIndex;
	bAutosave = true;
	SaveNow();
	OnProgressLoaded.Broadcast();
}

void ULNProgressionSubsystem::SaveNow()
{
	if (!Save || !IsValidSlot(ActiveSlot))
	{
		return;
	}
	Save->LastPlayed = FDateTime::UtcNow();
	UGameplayStatics::AsyncSaveGameToSlot(Save, SlotName(ActiveSlot), 0,
		FAsyncSaveGameToSlotDelegate::CreateLambda([](const FString& Slot, int32, bool bSuccess)
		{
			if (!bSuccess)
			{
				UE_LOG(LogLunaNova, Error, TEXT("Saving %s failed"), *Slot);
			}
		}));
}

void ULNProgressionSubsystem::DeleteSlot(int32 SlotIndex)
{
	if (IsValidSlot(SlotIndex))
	{
		UGameplayStatics::DeleteGameInSlot(SlotName(SlotIndex), 0);
		if (SlotIndex == ActiveSlot)
		{
			Save = NewObject<ULNSaveGame>(this);
			ActiveSlot = INDEX_NONE;
		}
	}
}

void ULNProgressionSubsystem::MigrateIfNeeded(ULNSaveGame& InSave) const
{
	if (InSave.Version > ULNSaveGame::CurrentVersion)
	{
		UE_LOG(LogLunaNova, Warning, TEXT("Save version %d is newer than this build (%d)"), InSave.Version, ULNSaveGame::CurrentVersion);
	}
	// Version 1 is the first format; future migrations go here, oldest first.
	InSave.Version = ULNSaveGame::CurrentVersion;
}

void ULNProgressionSubsystem::RequestAutosave()
{
	if (bAutosave)
	{
		SaveNow();
	}
}

bool ULNProgressionSubsystem::CompleteObjective(FName EpisodeId, FName ObjectiveId, FName DiscoveryId, FName BadgeId)
{
	if (!Save || EpisodeId.IsNone() || ObjectiveId.IsNone())
	{
		return false;
	}

	FLNEpisodeProgress& Progress = Save->Episodes.FindOrAdd(EpisodeId);
	bool bAlreadyDone = false;
	Progress.CompletedObjectives.Add(ObjectiveId, &bAlreadyDone);
	if (bAlreadyDone)
	{
		return false;
	}

	Save->CurrentEpisode = EpisodeId;
	if (!BadgeId.IsNone())
	{
		Save->Badges.Add(BadgeId);
	}
	if (!DiscoveryId.IsNone())
	{
		UnlockDiscovery(DiscoveryId);
	}

	if (!Progress.bCompleted && Progress.CompletedObjectives.Num() >= ObjectivesPerEpisode)
	{
		Progress.bCompleted = true;
		OnEpisodeCompleted.Broadcast(EpisodeId);
	}

	RequestAutosave();
	return true;
}

void ULNProgressionSubsystem::MarkIntroSeen(FName EpisodeId)
{
	if (Save && !EpisodeId.IsNone())
	{
		Save->Episodes.FindOrAdd(EpisodeId).bIntroSeen = true;
		RequestAutosave();
	}
}

bool ULNProgressionSubsystem::AddCollectible(FName CollectibleId)
{
	if (!Save || CollectibleId.IsNone())
	{
		return false;
	}
	bool bAlready = false;
	Save->Collectibles.Add(CollectibleId, &bAlready);
	if (!bAlready)
	{
		RequestAutosave();
	}
	return !bAlready;
}

bool ULNProgressionSubsystem::UnlockDiscovery(FName DiscoveryId)
{
	if (!Save || DiscoveryId.IsNone())
	{
		return false;
	}
	bool bAlready = false;
	Save->Discoveries.Add(DiscoveryId, &bAlready);
	if (!bAlready)
	{
		OnDiscovery.Broadcast(DiscoveryId);
		RequestAutosave();
	}
	return !bAlready;
}

int32 ULNProgressionSubsystem::GetStars(FName EpisodeId) const
{
	const FLNEpisodeProgress* Progress = Save ? Save->Episodes.Find(EpisodeId) : nullptr;
	return Progress ? FMath::Min(Progress->CompletedObjectives.Num(), ObjectivesPerEpisode) : 0;
}

int32 ULNProgressionSubsystem::GetTotalStars() const
{
	int32 Total = 0;
	if (Save)
	{
		for (const TPair<FName, FLNEpisodeProgress>& Pair : Save->Episodes)
		{
			Total += FMath::Min(Pair.Value.CompletedObjectives.Num(), ObjectivesPerEpisode);
		}
	}
	return Total;
}

bool ULNProgressionSubsystem::IsObjectiveComplete(FName EpisodeId, FName ObjectiveId) const
{
	const FLNEpisodeProgress* Progress = Save ? Save->Episodes.Find(EpisodeId) : nullptr;
	return Progress && Progress->CompletedObjectives.Contains(ObjectiveId);
}

bool ULNProgressionSubsystem::IsEpisodeComplete(FName EpisodeId) const
{
	const FLNEpisodeProgress* Progress = Save ? Save->Episodes.Find(EpisodeId) : nullptr;
	return Progress && Progress->bCompleted;
}

bool ULNProgressionSubsystem::IsEpisodeUnlocked(const ULNEpisodeDefinition* Episode) const
{
	if (!Episode)
	{
		return false;
	}
	return Episode->RequiresEpisode.IsNone() || IsEpisodeComplete(Episode->RequiresEpisode);
}

bool ULNProgressionSubsystem::HasDiscovery(FName DiscoveryId) const
{
	return Save && Save->Discoveries.Contains(DiscoveryId);
}

TArray<FName> ULNProgressionSubsystem::GetDiscoveries() const
{
	return Save ? Save->Discoveries.Array() : TArray<FName>();
}

FLNPlayerSettings ULNProgressionSubsystem::GetSettings() const
{
	return Save ? Save->Settings : FLNPlayerSettings();
}

void ULNProgressionSubsystem::SetSettings(const FLNPlayerSettings& NewSettings)
{
	if (!Save)
	{
		return;
	}
	Save->Settings = NewSettings;
	Save->Settings.MusicVolume = FMath::Clamp(NewSettings.MusicVolume, 0.f, 1.f);
	Save->Settings.DialogueVolume = FMath::Clamp(NewSettings.DialogueVolume, 0.f, 1.f);
	Save->Settings.EffectsVolume = FMath::Clamp(NewSettings.EffectsVolume, 0.f, 1.f);
	Save->Settings.TextScale = FMath::Clamp(NewSettings.TextScale, 1.f, 2.f);
	RequestAutosave();
}
