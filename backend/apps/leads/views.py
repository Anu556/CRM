from rest_framework import viewsets
from .models import Lead
from .serializers import LeadSerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response

class LeadViewSet(viewsets.ModelViewSet):
    def get_queryset(self):
        return Lead.objects.filter(is_converted=False).order_by('-created_at')
    serializer_class = LeadSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(assigned_to=self.request.user, created_by=self.request.user)

    @action(detail=True, methods=['post'])
    def convert(self, request, pk=None):
        from apps.opportunities.models import Opportunity
        from apps.opportunities.serializers import OpportunitySerializer
        
        lead = self.get_object()
        
        # Create Opportunity from Lead data
        opportunity = Opportunity.objects.create(
            name=lead.name,
            email=lead.email,
            phone=lead.phone,
            course=lead.course,
            category=lead.category,
            description=lead.description,
            price_list=lead.price_list,
            source_url=lead.source_url,
            lead_score=lead.lead_score,
            stack=lead.stack,
            created_by=request.user,
            converted_from=lead
        )
        
        lead.is_converted = True
        lead.save()
        
        serializer = OpportunitySerializer(opportunity)
        return Response({
            'message': 'Successfully converted to opportunities',
            'opportunity': serializer.data
        })
