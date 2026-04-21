from django.db import models
from django.utils import timezone
from django.conf import settings
from apps.leads.models import Lead

class Opportunity(models.Model):
    STATUS_CHOICES = [
        ('visiting', 'Visiting'),
        ('visited', 'Visited'),
        ('demo_attended', 'Demo Attended'),
        ('lost', 'Lost Opportunity'),
    ]

    STAGE_CHOICES = [
        ('new', 'New'),
        ('required_analysis', 'Required Analysis'),
        ('counsel', 'Counsel'),
        ('decision_pending', 'Decision Pending'),
        ('won', 'Won'),
    ]

    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    alternative_phone = models.CharField(max_length=20, blank=True, null=True)
    course = models.CharField(max_length=100, blank=True, null=True)
    category = models.CharField(max_length=100, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    price_list = models.CharField(max_length=100, blank=True, null=True)
    source_url = models.URLField(blank=True, null=True)
    opportunity_source = models.CharField(max_length=100, blank=True, null=True)
    lead_score = models.IntegerField(default=0)
    stack = models.CharField(max_length=100, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='visiting')
    stage = models.CharField(max_length=50, choices=STAGE_CHOICES, default='new')
    created_at = models.DateTimeField(default=timezone.now)
    next_follow_up = models.DateTimeField(blank=True, null=True)
    converted_from = models.ForeignKey(Lead, on_delete=models.SET_NULL, null=True, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_opportunities'
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} - {self.status}"
