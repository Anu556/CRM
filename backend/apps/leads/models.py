from django.db import models
from django.utils import timezone
from django.conf import settings

class Lead(models.Model):
    STATUS_CHOICES = [
        ('new', 'New'),
        ('not_contacted', 'Not Contacted'),
        ('attempted', 'Attempted'),
        ('warm', 'Warm'),
        ('cold', 'Cold'),
        ('interested', 'Interested'),
        ('not_interested', 'Not Interested'),
    ]

    STAGE_CHOICES = [
        ('new', 'New'),
        ('required_analysis', 'Required Analysis'),
        ('counsel', 'Counsel'),
        ('opportunity', 'Opportunity'),
        ('won', 'Won'),
    ]
    
    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    stage = models.CharField(max_length=50, choices=STAGE_CHOICES, default='new')
    stack = models.CharField(max_length=100, blank=True, null=True)
    source = models.CharField(max_length=100, blank=True, null=True)
    course = models.CharField(max_length=100, blank=True, null=True)
    category = models.CharField(max_length=100, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    price_list = models.CharField(max_length=100, blank=True, null=True)
    source_url = models.URLField(blank=True, null=True)
    next_follow_up = models.DateField(blank=True, null=True)
    cold_lead_reason = models.TextField(blank=True, null=True)
    lead_score = models.IntegerField(default=0)
    is_converted = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='assigned_leads'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_leads'
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} - {self.status}"
