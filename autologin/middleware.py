
from typing import Any, Callable
from django.http import HttpRequest, HttpResponse
from django.utils.timezone import now

from .models import PrivilegedSession
from .conf import settings
from logging import getLogger

logger = getLogger('autologin')

class AutoLoginMiddleware:
    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]) -> None:
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> Any:
        try:
            privileged_session = PrivilegedSession.objects.get(session_key=request.session.session_key)
            if now() - privileged_session.last_changed > settings.CYCLE_KEY_AFTER:
                request.session.cycle_key()
                privileged_session.session_key = request.session.session_key
                privileged_session.save()
                logger.info(f'Recycled session key for privileged connection "{privileged_session.name}"')
            request.session.set_expiry(settings.SESSION_EXPIRE_AFTER)
        except PrivilegedSession.DoesNotExist:
            pass

        response = self.get_response(request)

        return response
