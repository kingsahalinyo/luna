#include "Gameplay/LNPlayerCharacter.h"
#include "Gameplay/LNInteractorComponent.h"
#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/SpringArmComponent.h"
#include "InputActionValue.h"
#include "LunaNova.h"

ALNPlayerCharacter::ALNPlayerCharacter()
{
	GetCapsuleComponent()->InitCapsuleSize(34.f, 80.f);

	bUseControllerRotationYaw = false;
	bUseControllerRotationPitch = false;
	bUseControllerRotationRoll = false;

	UCharacterMovementComponent* MoveComp = GetCharacterMovement();
	MoveComp->bOrientRotationToMovement = true;
	MoveComp->RotationRate = FRotator(0.f, 540.f, 0.f);
	MoveComp->MaxWalkSpeed = 420.f;
	MoveComp->MinAnalogWalkSpeed = 40.f;
	MoveComp->JumpZVelocity = 560.f;
	MoveComp->AirControl = 0.6f;
	MoveComp->BrakingDecelerationWalking = 1800.f;
	JumpMaxHoldTime = 0.15f;

	CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
	CameraBoom->SetupAttachment(RootComponent);
	CameraBoom->TargetArmLength = 420.f;
	CameraBoom->SocketOffset = FVector(0.f, 40.f, 60.f);
	CameraBoom->bUsePawnControlRotation = true;
	CameraBoom->bEnableCameraLag = true;
	CameraBoom->CameraLagSpeed = 8.f;

	FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
	FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
	FollowCamera->bUsePawnControlRotation = false;

	Interactor = CreateDefaultSubobject<ULNInteractorComponent>(TEXT("Interactor"));
}

void ALNPlayerCharacter::BeginPlay()
{
	Super::BeginPlay();

	if (const APlayerController* PC = Cast<APlayerController>(GetController()))
	{
		if (UEnhancedInputLocalPlayerSubsystem* Input = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
		{
			if (DefaultMapping)
			{
				Input->AddMappingContext(DefaultMapping, 0);
			}
			else
			{
				UE_LOG(LogLunaNova, Error, TEXT("%s has no input mapping context; set it on BP_Luna"), *GetName());
			}
		}
	}
}

void ALNPlayerCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
	Super::SetupPlayerInputComponent(PlayerInputComponent);

	UEnhancedInputComponent* Input = Cast<UEnhancedInputComponent>(PlayerInputComponent);
	if (!Input)
	{
		UE_LOG(LogLunaNova, Error, TEXT("Enhanced Input is not the default input component"));
		return;
	}

	if (MoveAction) Input->BindAction(MoveAction, ETriggerEvent::Triggered, this, &ALNPlayerCharacter::Move);
	if (LookAction) Input->BindAction(LookAction, ETriggerEvent::Triggered, this, &ALNPlayerCharacter::Look);
	if (JumpAction)
	{
		Input->BindAction(JumpAction, ETriggerEvent::Started, this, &ACharacter::Jump);
		Input->BindAction(JumpAction, ETriggerEvent::Completed, this, &ACharacter::StopJumping);
	}
	if (InteractAction) Input->BindAction(InteractAction, ETriggerEvent::Started, this, &ALNPlayerCharacter::DoInteract);
	if (PauseAction) Input->BindAction(PauseAction, ETriggerEvent::Started, this, &ALNPlayerCharacter::DoPause);
}

void ALNPlayerCharacter::Move(const FInputActionValue& Value)
{
	const FVector2D Axis = Value.Get<FVector2D>();
	if (!Controller || Axis.IsNearlyZero())
	{
		return;
	}
	const FRotator Yaw(0.f, Controller->GetControlRotation().Yaw, 0.f);
	AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::X), Axis.Y);
	AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::Y), Axis.X);
}

void ALNPlayerCharacter::Look(const FInputActionValue& Value)
{
	const FVector2D Axis = Value.Get<FVector2D>() * LookSensitivity;
	AddControllerYawInput(Axis.X);
	AddControllerPitchInput(Axis.Y);
}

void ALNPlayerCharacter::DoInteract()
{
	Interactor->Interact();
}

void ALNPlayerCharacter::DoPause()
{
	OnPauseRequested.Broadcast();
}

void ALNPlayerCharacter::SetGravityScale(float Scale)
{
	GetCharacterMovement()->GravityScale = FMath::Clamp(Scale, 0.05f, 2.f);
}
