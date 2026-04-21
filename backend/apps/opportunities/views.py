from rest_framework import viewsets
from .models import Opportunity
from .serializers import OpportunitySerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.students.models import Student
from apps.students.serializers import StudentSerializer

class OpportunityViewSet(viewsets.ModelViewSet):
    def get_queryset(self):
        return Opportunity.objects.exclude(stage='won').order_by('-created_at')
    serializer_class = OpportunitySerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['post'])
    def convert(self, request, pk=None):
        opportunity = self.get_object()
        
        # Create Student from Opportunity data
        student = Student.objects.create(
            name=opportunity.name,
            email=opportunity.email,
            phone=opportunity.phone,
            alternative_phone=opportunity.alternative_phone,
            course=opportunity.course,
            created_by=request.user,
            converted_from=opportunity
        )
        
        # Mark opportunity as won
        opportunity.stage = 'won'
        opportunity.save()
        
        serializer = StudentSerializer(student)
        return Response({
            'message': 'Successfully converted to learners',
            'student': serializer.data
        })
