from utils.settings import AppSettings

from datetime import timedelta

CYCLE_KEY_AFTER = timedelta(days=30)
SESSION_EXPIRE_AFTER = timedelta(days=90)

settings = AppSettings('AUTOLOGIN', globals())
