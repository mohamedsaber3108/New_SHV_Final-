from rest_framework import serializers

from .models import Article, PortfolioCompany, SiteSettings, TeamMember, TimelineEntry


class _Media(serializers.ModelSerializer):
    def media(self, field):
        if not field:
            return ""
        request = self.context.get("request")
        return request.build_absolute_uri(field.url) if request else field.url


class PortfolioCompanySerializer(_Media):
    logo = serializers.SerializerMethodField()
    cohort = serializers.CharField(source="cohort.key", default=None, read_only=True)

    class Meta:
        model = PortfolioCompany
        fields = ["name", "one_liner", "one_liner_ar", "sector", "stage", "country", "region",
                  "website", "logo", "cohort", "featured"]

    def get_logo(self, obj) -> str:
        return self.media(obj.logo)


class TeamMemberSerializer(_Media):
    photo = serializers.SerializerMethodField()

    class Meta:
        model = TeamMember
        fields = ["name", "name_ar", "role", "role_ar", "bio", "bio_ar", "photo", "linkedin"]

    def get_photo(self, obj) -> str:
        return self.media(obj.photo)


class TimelineEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = TimelineEntry
        fields = ["year", "title", "title_ar", "body", "body_ar"]


class ArticleListSerializer(_Media):
    cover = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = ["slug", "title", "title_ar", "excerpt", "excerpt_ar", "category", "author",
                  "cover", "published_at", "featured"]

    def get_cover(self, obj) -> str:
        return self.media(obj.cover)


class ArticleDetailSerializer(ArticleListSerializer):
    class Meta(ArticleListSerializer.Meta):
        fields = ArticleListSerializer.Meta.fields + ["body", "body_ar"]


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = ["contact_email", "linkedin_url", "x_url", "instagram_url", "announcement",
                  "announcement_ar", "announcement_url", "show_games", "show_insights", "show_events",
                  "show_invest", "applications_paused"]
