from rest_framework import serializers
from .models import Opportunity

class OpportunitySerializer(serializers.ModelSerializer):
    created_by = serializers.SerializerMethodField()
    created_by_role = serializers.SerializerMethodField()

    def get_created_by(self, obj):
        return obj.created_by.username if obj.created_by else None

    def get_created_by_role(self, obj):
        return obj.created_by.role if obj.created_by else None

    class Meta:
        model = Opportunity
        fields = '__all__'
