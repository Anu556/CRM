from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from apps.leads.models import Lead
from apps.opportunities.models import Opportunity
from apps.students.models import Student
from django.utils import timezone
from datetime import timedelta

class DashboardMetricsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # Base querysets respecting roles
        if user.role == 'sales':
            leads_qs = Lead.objects.filter(created_by=user)
            opps_qs = Opportunity.objects.filter(created_by=user)
            learners_qs = Student.objects.filter(created_by=user)
        else:
            leads_qs = Lead.objects.all()
            opps_qs = Opportunity.objects.all()
            learners_qs = Student.objects.all()

        # 1. Lead Stat Counts
        warm_leads_count = leads_qs.filter(status='warm').count()
        attempted_count = leads_qs.filter(status='attempted').count()
        cold_leads_count = leads_qs.filter(status='cold').count()
        not_contacted_count = leads_qs.filter(status='not_contacted').count()

        # 2. Today Leads timeline by hour
        today = timezone.localtime().date()
        today_start = timezone.make_aware(timezone.datetime.combine(today, timezone.datetime.min.time()))
        today_end = today_start + timedelta(days=1)
        
        today_leads = leads_qs.filter(created_at__gte=today_start, created_at__lt=today_end)
        
        # Group by hour
        hourly_counts = {i: 0 for i in range(24)}
        for lead in today_leads:
            local_time = timezone.localtime(lead.created_at)
            hourly_counts[local_time.hour] += 1
            
        def format_hour(h):
            if h == 0: return '12am'
            if h < 12: return f'{h}am'
            if h == 12: return '12pm'
            return f'{h-12}pm'
            
        today_timeline = [{'name': format_hour(h), 'leads': hourly_counts.get(h, 0)} for h in range(24)]
        
        # 3. Analytics (Doughnut Chart)
        total_leads = leads_qs.count()
        total_opps = opps_qs.count()
        total_learners = learners_qs.count()

        return Response({
            'stats': {
                'warm_leads': warm_leads_count,
                'attempted': attempted_count,
                'cold_leads': cold_leads_count,
                'not_contacted': not_contacted_count
            },
            'today_timeline': today_timeline,
            'analytics': [
                {'name': 'Warm Leads', 'value': warm_leads_count},
                {'name': 'Attempted', 'value': attempted_count},
                {'name': 'Not Contacted', 'value': not_contacted_count},
                {'name': 'Cold Leads', 'value': cold_leads_count}
            ]
        })
