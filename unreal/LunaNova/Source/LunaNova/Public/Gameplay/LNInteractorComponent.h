#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "LNInteractorComponent.generated.h"

class ULNInteractableComponent;

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FLNOnFocusChanged, ULNInteractableComponent*, NewFocus);

/**
 * Lives on the player. Ten times a second it picks the best interactable in reach,
 * preferring what the player faces, and raises the prompt for the HUD.
 */
UCLASS(ClassGroup = (LunaNova), meta = (BlueprintSpawnableComponent))
class LUNANOVA_API ULNInteractorComponent : public UActorComponent
{
	GENERATED_BODY()

public:
	ULNInteractorComponent();

	UFUNCTION(BlueprintCallable, Category = "Interaction") void Interact();
	UFUNCTION(BlueprintPure, Category = "Interaction") ULNInteractableComponent* GetFocus() const { return Focus.Get(); }

	UPROPERTY(BlueprintAssignable) FLNOnFocusChanged OnFocusChanged;

	/** Search radius in centimetres. Each interactable also checks its own radius. */
	UPROPERTY(EditAnywhere, Category = "Interaction") float SearchRadius = 400.f;

	/** How strongly facing matters against distance, 0 to 1. */
	UPROPERTY(EditAnywhere, Category = "Interaction", meta = (ClampMin = 0, ClampMax = 1)) float FacingWeight = 0.6f;

protected:
	virtual void BeginPlay() override;
	virtual void EndPlay(const EEndPlayReason::Type Reason) override;

private:
	void UpdateFocus();

	TWeakObjectPtr<ULNInteractableComponent> Focus;
	FTimerHandle FocusTimer;
};
