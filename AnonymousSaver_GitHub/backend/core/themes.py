from enum import Enum
from pydantic import BaseModel

class ThemeColors(BaseModel):
    bg_color: tuple[int, int, int]
    text_color: tuple[int, int, int]
    name: str
    id: str

class Themes(Enum):
    AMOLED_BLACK = ThemeColors(
        id="amoled_black",
        name="AMOLED Black",
        bg_color=(0, 0, 0),
        text_color=(230, 230, 230)
    )
    MIDNIGHT_BLUE = ThemeColors(
        id="midnight_blue",
        name="Midnight Blue",
        bg_color=(10, 25, 47),
        text_color=(204, 214, 246)
    )
    WARM_SEPIA_DARK = ThemeColors(
        id="warm_sepia_dark",
        name="Warm Sepia Dark",
        bg_color=(43, 38, 33),
        text_color=(219, 204, 184)
    )
    HACKER_GREEN = ThemeColors(
        id="hacker_green",
        name="Hacker Green",
        bg_color=(5, 10, 5),
        text_color=(0, 255, 65)
    )
    SOFT_GRAY = ThemeColors(
        id="soft_gray",
        name="Soft Gray",
        bg_color=(30, 30, 30),
        text_color=(210, 210, 210)
    )

def get_theme(theme_id: str) -> ThemeColors:
    for theme in Themes:
        if theme.value.id == theme_id:
            return theme.value
    return Themes.AMOLED_BLACK.value  # default
