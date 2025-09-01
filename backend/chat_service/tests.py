# chat_service/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .nlp import detect_intent, extract_entities
# from .models import DeviceUsage
from django.utils.timezone import now, timedelta

class ChatQueryView(APIView):
    def post(self, request):
        question = request.data.get("question", "")
        intent = detect_intent(question)
        entities = extract_entities(question)

        # Default date filter
        date = entities.get("date", "today")
        today = now().date()
        if date == "yesterday":
            target_date = today - timedelta(days=1)
        else:
            target_date = today

        # --- Intent handling ---
        if intent == "energy_usage":
            device = entities.get("device")
            if not device:
                return Response(
                    {"error": "Please specify a device (e.g., 'my fridge', 'my AC')."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            # usage = DeviceUsage.objects.filter(device__icontains=device, date=target_date).first()
            # if usage:
                # return Response({"device": device, "date": str(target_date), "usage": usage.usage_kwh})
            return Response({"device": device, "date": str(target_date), "usage": 0})

        elif intent == "top_devices":
            # ✅ Do NOT require device here
            # usages = DeviceUsage.objects.filter(date=target_date).order_by("-usage_kwh")[:5]
            devices = [{"device": u.device, "usage": u.usage_kwh} for u in usages]
            return Response({"date": str(target_date), "devices": devices})

        else:
            return Response({"error": "Sorry, I didn’t understand that."}, status=status.HTTP_400_BAD_REQUEST)
