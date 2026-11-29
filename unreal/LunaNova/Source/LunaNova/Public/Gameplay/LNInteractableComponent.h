#pragma once

#include "CoreMinimal.h"
#include "Components/SceneComponent.h"
#include "LNInteractableComponent.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FLNOnInteracted, APawn*, Interactor);

/**
 * Add to any actor the player can look at or use: a moon rock, a telescope part, Nova.
 * Optionally completes an objective or unlocks a journal entry by itself, so simple
 * discoveries need no Blueprint at all.
 */
UCLASS(ClassGroup = (LunaNova), meta = (BlueprintSpawnableComponent))
class LUNANOVA_API ULNInteractableComponent : public USceneComponent
{
	GENERATED_BODY()

public:
	ULNInteractableComponent();

	/** Short verb phrase shown on the prompt, for example "Scan the crater". */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Interaction") FText Prompt;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Interaction") bool bEnabled = true;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Interaction") bool bSingleUse = false;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Interaction", meta = (ClampMin = 50)) float Radius = 250.f;

	/** Completes this objective of the active episode when used. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Interaction|Rewards") FName CompletesObjective;
	/** Adds this journal entry when used. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Interaction|Rewards") FName UnlocksDiscovery;
	/** Counts towards the star-dust collection when used. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Interaction|Rewards") FName CollectibleId;

	UPROPERTY(BlueprintAssignable) FLNOnInteracted OnInteracted;
	UPROPERTY(BlueprintAssignable) FLNOnInteracted OnFocused;
	UPROPERTY(BlueprintAssignable) FLNOnInteracted OnUnfocused;

	UFUNCTION(BlueprintPure, Category = "Interaction") bool CanInteract(const APawn* Interactor) const;
	void Interact(APawn* Interactor);
};
