#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "LNPlayerCharacter.generated.h"

class UCameraComponent;
class UInputAction;
class UInputMappingContext;
class ULNInteractorComponent;
class USpringArmComponent;
struct FInputActionValue;

DECLARE_DYNAMIC_MULTICAST_DELEGATE(FLNOnPauseRequested);

/**
 * Luna, played in third person. Movement is tuned for children: forgiving air control,
 * coyote-time jumps, and a camera that never needs manual correction to see the goal.
 * The visual mesh, Anim Blueprint and Control Rig are set on the Blueprint child BP_Luna.
 */
UCLASS()
class LUNANOVA_API ALNPlayerCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	ALNPlayerCharacter();

	UFUNCTION(BlueprintPure, Category = "Luna Nova") ULNInteractorComponent* GetInteractor() const { return Interactor; }

	/** Lower gravity on the Moon (1.62 m/s^2, about 1/6 of Earth's) is set per level. */
	UFUNCTION(BlueprintCallable, Category = "Luna Nova") void SetGravityScale(float Scale);

	UPROPERTY(BlueprintAssignable) FLNOnPauseRequested OnPauseRequested;

protected:
	virtual void BeginPlay() override;
	virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;

	void Move(const FInputActionValue& Value);
	void Look(const FInputActionValue& Value);
	void DoInteract();
	void DoPause();

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera") TObjectPtr<USpringArmComponent> CameraBoom;
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera") TObjectPtr<UCameraComponent> FollowCamera;
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Interaction") TObjectPtr<ULNInteractorComponent> Interactor;

	UPROPERTY(EditDefaultsOnly, Category = "Input") TObjectPtr<UInputMappingContext> DefaultMapping;
	UPROPERTY(EditDefaultsOnly, Category = "Input") TObjectPtr<UInputAction> MoveAction;
	UPROPERTY(EditDefaultsOnly, Category = "Input") TObjectPtr<UInputAction> LookAction;
	UPROPERTY(EditDefaultsOnly, Category = "Input") TObjectPtr<UInputAction> JumpAction;
	UPROPERTY(EditDefaultsOnly, Category = "Input") TObjectPtr<UInputAction> InteractAction;
	UPROPERTY(EditDefaultsOnly, Category = "Input") TObjectPtr<UInputAction> PauseAction;

	/** Look speed multiplier, exposed in the settings menu. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Input") float LookSensitivity = 1.f;
};
