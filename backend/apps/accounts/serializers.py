"""Serializers for the accounts app."""
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


# ── Registration ───────────────────────────────────────────────────────────────

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    full_name = serializers.CharField(write_only=True, required=False, default="")

    class Meta:
        model = User
        fields = ["email", "password", "full_name"]

    def validate_email(self, value):
        value = value.lower().strip()
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def create(self, validated_data):
        full_name = validated_data.pop("full_name", "")
        first_name, _, last_name = full_name.partition(" ")
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=first_name.strip(),
            last_name=last_name.strip(),
            is_active=True,
        )
        return user


# ── Login ──────────────────────────────────────────────────────────────────────

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Extend simplejwt login to return user data alongside tokens."""

    def validate(self, attrs):
        data = super().validate(attrs)
        user = self.user
        data["user"] = UserProfileSerializer(user).data
        return data


# ── User Profile ───────────────────────────────────────────────────────────────

class UserProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "uuid",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "status",
            "avatar_url",
            "linkedin_url",
            "notif_email",
            "notif_updates",
            "notif_events",
            "created_at",
        ]
        read_only_fields = ["uuid", "email", "status", "created_at"]

    def get_full_name(self, obj):
        return obj.full_name

    def get_avatar_url(self, obj):
        request = self.context.get("request")
        if obj.avatar and request:
            return request.build_absolute_uri(obj.avatar.url)
        return None


class UserUpdateSerializer(serializers.ModelSerializer):
    """For PATCH /api/v1/users/me/ — update profile fields."""

    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "role",
            "linkedin_url",
            "notif_email",
            "notif_updates",
            "notif_events",
        ]

    def validate_role(self, value):
        valid = [choice[0] for choice in User.ROLE_CHOICES]
        if value and value not in valid:
            raise serializers.ValidationError(f"Role must be one of: {', '.join(valid)}")
        return value


# ── Change Password ────────────────────────────────────────────────────────────

class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=6)

    def validate_current_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate_new_password(self, value):
        validate_password(value, self.context["request"].user)
        return value


# ── Avatar Upload ──────────────────────────────────────────────────────────────

class AvatarUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["avatar"]

    def validate_avatar(self, value):
        from django.conf import settings
        max_bytes = getattr(settings, "MAX_UPLOAD_SIZE_MB", 10) * 1024 * 1024
        if value.size > max_bytes:
            raise serializers.ValidationError(
                f"File too large. Maximum size is {settings.MAX_UPLOAD_SIZE_MB} MB."
            )
        allowed_types = ["image/jpeg", "image/png", "image/webp", "image/gif"]
        if hasattr(value, "content_type") and value.content_type not in allowed_types:
            raise serializers.ValidationError("Only JPEG, PNG, WebP and GIF images are allowed.")
        return value


# ── Password Reset ─────────────────────────────────────────────────────────────

class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(min_length=6, write_only=True)
