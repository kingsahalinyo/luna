#include "Gameplay/LNInteractableComponent.h"
#include "Progression/LNMissionSubsystem.h"
#include "Progression/LNProgressionSubsystem.h"
#include "Engine/GameInstance.h"
#include "GameFramework/Pawn.h"
#include "Kismet/GameplayStatics.h"

ULNInteractableComponent::ULNInteractableComponent()
{
	PrimaryComponentTick.bCanEverTick = false;
}

bool ULNInteractableComponent::CanInteract(const APawn* Interactor) const
{
	if (!bEnabled || !Interactor)
	{
		return false;
	}
	return FVector::DistSquared(Interactor->GetActorLocation(), GetComponentLocation()) <= FMath::Square(Radius);
}

void ULNInteractableComponent::Interact(APawn* Interactor)
{
	if (!CanInteract(Interactor))
	{
		return;
	}

	if (UGameInstance* GI = UGameplayStatics::GetGameInstance(this))
	{
		if (!CompletesObjective.IsNone())
		{
			GI->GetSubsystem<ULNMissionSubsystem>()->CompleteObjective(CompletesObjective);
		}
		ULNProgressionSubsystem* Progression = GI->GetSubsystem<ULNProgressionSubsystem>();
		if (!UnlocksDiscovery.IsNone())
		{
			Progression->UnlockDiscovery(UnlocksDiscovery);
		}
		if (!CollectibleId.IsNone())
		{
			Progression->AddCollectible(CollectibleId);
		}
	}

	OnInteracted.Broadcast(Interactor);
	if (bSingleUse)
	{
		bEnabled = false;
	}
}
