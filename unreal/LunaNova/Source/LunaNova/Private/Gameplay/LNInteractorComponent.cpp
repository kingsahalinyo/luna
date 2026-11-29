#include "Gameplay/LNInteractorComponent.h"
#include "Gameplay/LNInteractableComponent.h"
#include "Engine/OverlapResult.h"
#include "Engine/World.h"
#include "GameFramework/Pawn.h"
#include "TimerManager.h"

ULNInteractorComponent::ULNInteractorComponent()
{
	PrimaryComponentTick.bCanEverTick = false;
}

void ULNInteractorComponent::BeginPlay()
{
	Super::BeginPlay();
	GetWorld()->GetTimerManager().SetTimer(FocusTimer, this, &ULNInteractorComponent::UpdateFocus, 0.1f, true);
}

void ULNInteractorComponent::EndPlay(const EEndPlayReason::Type Reason)
{
	GetWorld()->GetTimerManager().ClearTimer(FocusTimer);
	Super::EndPlay(Reason);
}

void ULNInteractorComponent::UpdateFocus()
{
	APawn* Pawn = Cast<APawn>(GetOwner());
	if (!Pawn)
	{
		return;
	}

	TArray<FOverlapResult> Overlaps;
	FCollisionQueryParams Params(SCENE_QUERY_STAT(LNInteract), false, Pawn);
	GetWorld()->OverlapMultiByObjectType(Overlaps, Pawn->GetActorLocation(), FQuat::Identity,
		FCollisionObjectQueryParams::AllObjects, FCollisionShape::MakeSphere(SearchRadius), Params);

	const FVector Origin = Pawn->GetActorLocation();
	const FVector Forward = Pawn->GetActorForwardVector();
	ULNInteractableComponent* Best = nullptr;
	float BestScore = -FLT_MAX;
	TSet<const AActor*> Seen;

	for (const FOverlapResult& Overlap : Overlaps)
	{
		const AActor* Actor = Overlap.GetActor();
		if (!Actor || Seen.Contains(Actor))
		{
			continue;
		}
		Seen.Add(Actor);

		TInlineComponentArray<ULNInteractableComponent*> Candidates(Actor);
		for (ULNInteractableComponent* Candidate : Candidates)
		{
			if (!Candidate->CanInteract(Pawn))
			{
				continue;
			}
			const FVector ToTarget = Candidate->GetComponentLocation() - Origin;
			const float Distance01 = FMath::Clamp(ToTarget.Size() / SearchRadius, 0.f, 1.f);
			const float Facing = FVector::DotProduct(Forward, ToTarget.GetSafeNormal());
			const float Score = FacingWeight * Facing - (1.f - FacingWeight) * Distance01;
			if (Score > BestScore)
			{
				BestScore = Score;
				Best = Candidate;
			}
		}
	}

	if (Best != Focus.Get())
	{
		if (ULNInteractableComponent* Old = Focus.Get())
		{
			Old->OnUnfocused.Broadcast(Pawn);
		}
		Focus = Best;
		if (Best)
		{
			Best->OnFocused.Broadcast(Pawn);
		}
		OnFocusChanged.Broadcast(Best);
	}
}

void ULNInteractorComponent::Interact()
{
	if (ULNInteractableComponent* Target = Focus.Get())
	{
		Target->Interact(Cast<APawn>(GetOwner()));
	}
}
