import React from "react";
import clsx from "clsx";
import { fade, makeStyles, useTheme } from "@material-ui/core/styles";
import Drawer from "@material-ui/core/Drawer";
import AppBar from "@material-ui/core/AppBar";
import Toolbar from "@material-ui/core/Toolbar";
import List from "@material-ui/core/List";
import CssBaseline from "@material-ui/core/CssBaseline";
import Typography from "@material-ui/core/Typography";
import Divider from "@material-ui/core/Divider";
import IconButton from "@material-ui/core/IconButton";
import ButtonBase from "@material-ui/core/ButtonBase";
import MenuIcon from "@material-ui/icons/Menu";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";
import ListItem from "@material-ui/core/ListItem";
import ListItemText from "@material-ui/core/ListItemText";
import SearchIcon from "@material-ui/icons/Search";
import InputBase from "@material-ui/core/InputBase";
import Tooltip from "@material-ui/core/Tooltip";
import OpenInNewIcon from "@material-ui/icons/OpenInNew";

import Grid from "@material-ui/core/Grid";
import axios from "axios";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import PlayArrowIcon from "@material-ui/icons/PlayArrow";
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";
import Accordion from "@material-ui/core/Accordion";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import { useEffect, useMemo, useRef, useState } from "react";
import PauseIcon from "@material-ui/icons/Pause";
import PauseCircleFilledIcon from "@material-ui/icons/PauseCircleFilled";
import FavoriteIcon from "@material-ui/icons/Favorite";
import FavoriteBorderIcon from "@material-ui/icons/FavoriteBorder";
import DragIndicatorIcon from "@material-ui/icons/DragIndicator";

const drawerWidth = 240;
const STATION_BATCH_SIZE = 32;
const RADIO_FALLBACK_IMAGE = `${process.env.PUBLIC_URL.replace(
  /\/$/,
  ""
)}/radio-icon.svg`;
const getStationId = (station) =>
  station.stationuuid || station.changeuuid;

const useStyles = makeStyles((theme) => ({
  search: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    borderRadius: theme.shape.borderRadius,
    backgroundColor: fade(theme.palette.common.white, 0.15),
    "&:hover": {
      backgroundColor: fade(theme.palette.common.white, 0.25),
    },
    marginLeft: 0,
    width: 48,
    flexShrink: 0,
    [theme.breakpoints.up("sm")]: {
      marginLeft: theme.spacing(1),
      width: "auto",
    },
  },
  searchCollapsed: {
    [theme.breakpoints.down("xs")]: {
      "& $inputRoot": {
        display: "none",
      },
    },
  },
  searchExpanded: {
    [theme.breakpoints.down("xs")]: {
      width: 140,
      maxWidth: "calc(100vw - 120px)",
      "& $inputRoot": {
        width: "calc(100% - 48px)",
        flex: 1,
        minWidth: 0,
        order: 1,
      },
      "& $mobileSearchToggle": {
        order: 2,
      },
    },
  },
  searchIcon: {
    padding: theme.spacing(0, 2),
    height: "100%",
    position: "absolute",
    pointerEvents: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    [theme.breakpoints.down("xs")]: {
      display: "none",
    },
  },
  mobileSearchToggle: {
    display: "none",
    [theme.breakpoints.down("xs")]: {
      display: "inline-flex",
      color: "inherit",
    },
  },
  desktopSearchClose: {
    display: "none",
    [theme.breakpoints.up("sm")]: {
      display: "inline-flex",
      color: "inherit",
    },
  },
  inputRoot: {
    color: "inherit",
  },
  stationInfo: {
    flexGrow: 1,
    minWidth: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  stationTitle: {
    minWidth: 0,
    maxWidth: "100%",
    margin: theme.spacing(0, 1),
    color: "inherit",
    justifyContent: "flex-start",
    textAlign: "left",
    overflow: "hidden",
    flex: "0 1 auto",
  },
  playbackControl: {
    color: "inherit",
    flexShrink: 0,
  },
  cardPlayButton: {
    padding: theme.spacing(1),
    "& .MuiSvgIcon-root": {
      fontSize: 40,
    },
  },
  popupPlayButton: {
    padding: theme.spacing(1),
    marginLeft: "auto",
    [theme.breakpoints.down("xs")]: {
      marginLeft: 0,
      marginRight: "auto",
    },
  },
  favoriteDragHandle: {
    padding: theme.spacing(1),
    cursor: "grab",
    touchAction: "none",
    "&:active": {
      cursor: "grabbing",
    },
  },
  favoriteDragging: {
    opacity: 0.5,
  },
  favoriteDropIndicator: {
    position: "fixed",
    pointerEvents: "none",
    backgroundColor: theme.palette.primary.main,
    borderRadius: 2,
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    zIndex: theme.zIndex.tooltip,
  },
  inputInput: {
    padding: theme.spacing(1, 1, 1, 0),
    // vertical padding + font size from searchIcon
    paddingLeft: `calc(1em + ${theme.spacing(4)}px)`,
    transition: theme.transitions.create("width"),
    width: "100%",
    [theme.breakpoints.down("xs")]: {
      paddingLeft: theme.spacing(1),
    },
    [theme.breakpoints.up("sm")]: {
      width: "1ch",
      "&:focus": {
        width: "20ch",
      },
    },
  },
  root: {
    display: "flex",
    justifyContent: "space-between",
  },
  rootCard: {
    display: "flex",
    maxWidth: 500,
    width: "100%",
    height: 100,
    justifyContent: "space-between",
    margin: 5,
    [theme.breakpoints.down("xs")]: {
      flexDirection: "row-reverse",
      height: "auto",
      minHeight: 100,
      minWidth: 0,
    },
  },
  appBar: {
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
  },
  appBarShift: {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  },
  menuButton: {
    marginRight: 36,
    [theme.breakpoints.down("xs")]: {
      marginRight: theme.spacing(1),
    },
  },
  hide: {
    display: "none",
  },
  drawer: {
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: "nowrap",
  },
  drawerOpen: {
    width: drawerWidth,
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  },
  drawerClose: {
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: "hidden",
    width: theme.spacing(0) + 1,
    [theme.breakpoints.up("sm")]: {
      width: theme.spacing(0) + 1,
    },
  },
  paper: {
    height: 100,
    width: 100,
  },

  control: {
    padding: theme.spacing(2),
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    padding: theme.spacing(0, 1),
    // necessary for content to be below app bar
    ...theme.mixins.toolbar,
  },
  content: {
    flexGrow: 1,
    padding: theme.spacing(3),
  },
  contentCard: {
    // flex: "1 0 auto",
    paddingTop: 0,
    [theme.breakpoints.down("xs")]: {
      textAlign: "right",
      width: "100%",
      minWidth: 0,
      boxSizing: "border-box",
    },
  },
  stationCardName: {
    [theme.breakpoints.down("xs")]: {
      minWidth: 0,
      whiteSpace: "normal",
      overflowWrap: "anywhere",
    },
  },
  trackTitle: {
    minWidth: 0,
    [theme.breakpoints.up("sm")]: {
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    [theme.breakpoints.down("xs")]: {
      whiteSpace: "normal",
      overflowWrap: "anywhere",
    },
  },
  details: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minWidth: 0,
  },
  controls: {
    display: "flex",
    alignItems: "center",
    width: "100%",
    [theme.breakpoints.down("xs")]: {
      flexDirection: "row-reverse",
    },
    // paddingLeft: theme.spacing(1),
    // paddingBottom: theme.spacing(1),
  },
  cover: {
    width: 100,
    height: 100,
  },
}));

export default function MiniDrawer() {
  const classes = useStyles();
  const [stations, setStations] = useState([]);
  const [counties, setCounties] = useState([]);
  const [stranaDisplay, setstranaDisplay] = useState("World Web Radio");
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const theme = useTheme();
  const [selectedIndex, setSelectedIndex] = React.useState();
  const [open, setOpen] = React.useState(false);
  const [activeView, setActiveView] = useState("stations");
  const [searchOpen, setSearchOpen] = useState(false);
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false);
  const searchContainerRef = useRef(null);
  const audioRef = useRef(null);
  const [playingStationId, setPlayingStationId] = useState(null);
  const [currentStation, setCurrentStation] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [streamMetadata, setStreamMetadata] = useState(null);
  const [visibleStationCount, setVisibleStationCount] = useState(
    STATION_BATCH_SIZE
  );
  const stationListEndRef = useRef(null);
  const favoriteDragRef = useRef(null);
  const [draggedFavoriteId, setDraggedFavoriteId] = useState(null);
  const [favoriteDropTarget, setFavoriteDropTarget] = useState(null);
  const [favoriteStations, setFavoriteStations] = useState(() => {
    try {
      const savedFavorites = localStorage.getItem("world-web-radio-favorites");
      return savedFavorites ? JSON.parse(savedFavorites) : [];
    } catch (error) {
      console.log("Error loading favorites - ", error);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "world-web-radio-favorites",
      JSON.stringify(favoriteStations)
    );
  }, [favoriteStations]);

  useEffect(() => {
    if (!searchOpen) return undefined;

    const closeSearchOnOutsideClick = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", closeSearchOnOutsideClick);
    document.addEventListener("touchstart", closeSearchOnOutsideClick);
    return () => {
      document.removeEventListener("mousedown", closeSearchOnOutsideClick);
      document.removeEventListener("touchstart", closeSearchOnOutsideClick);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (!currentStation || !isPlaying) {
      setStreamMetadata((metadata) =>
        metadata && metadata.loading
          ? { ...metadata, loading: false }
          : metadata
      );
      return undefined;
    }

    const stationId = getStationId(currentStation);
    let cancelled = false;
    let requestInProgress = false;

    setStreamMetadata({
      stationId,
      title: null,
      artworkUrl: null,
      loading: true,
      error: false,
    });

    const updateStreamMetadata = async () => {
      if (requestInProgress) return;
      requestInProgress = true;

      try {
        const response = await fetch(
          `/.netlify/functions/now-playing?stationuuid=${encodeURIComponent(
            stationId
          )}`
        );
        if (!response.ok) {
          throw new Error(`Metadata request failed: ${response.status}`);
        }

        const result = await response.json();
        if (cancelled) return;

        const title =
          typeof result.title === "string" ? result.title.trim() : "";
        const artworkUrl =
          typeof result.artworkUrl === "string"
            ? result.artworkUrl.trim()
            : null;
        setStreamMetadata({
          stationId,
          title: title || null,
          artworkUrl: artworkUrl || null,
          loading: false,
          error: false,
        });
      } catch (error) {
        if (cancelled) return;
        console.error("Unable to retrieve live track metadata", error);
        setStreamMetadata({
          stationId,
          title: null,
          artworkUrl: null,
          loading: false,
          error: true,
        });
      } finally {
        requestInProgress = false;
      }
    };

    updateStreamMetadata();
    const intervalId = window.setInterval(updateStreamMetadata, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [currentStation, isPlaying]);

  const isFavorite = (station) =>
    favoriteStations.some(
      (favorite) => getStationId(favorite) === getStationId(station)
    );

  const toggleFavorite = (station) => {
    if (isFavorite(station)) {
      setFavoriteStations((favorites) =>
        favorites.filter(
          (favorite) => getStationId(favorite) !== getStationId(station)
        )
      );
    } else {
      setFavoriteStations((favorites) => [...favorites, station]);
    }
  };
  const startFavoriteDrag = (event, station) => {
    event.preventDefault();
    if (event.currentTarget.setPointerCapture) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    const stationId = getStationId(station);
    favoriteDragRef.current = {
      pointerId: event.pointerId,
      sourceId: stationId,
    };
    setDraggedFavoriteId(stationId);
    setFavoriteDropTarget(null);
  };

  const updateFavoriteDrag = (event) => {
    const drag = favoriteDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const cards = Array.from(
      document.querySelectorAll("[data-favorite-station-id]")
    );
    if (cards.length === 0) return;

    const elementUnderPointer = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest("[data-favorite-station-id]");
    let target = cards.includes(elementUnderPointer) ? elementUnderPointer : null;

    if (!target) {
      let nearestDistance = Infinity;
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const distanceX = Math.max(
          rect.left - event.clientX,
          0,
          event.clientX - rect.right
        );
        const distanceY = Math.max(
          rect.top - event.clientY,
          0,
          event.clientY - rect.bottom
        );
        const distance = distanceX ** 2 + distanceY ** 2;
        if (distance < nearestDistance) {
          nearestDistance = distance;
          target = card;
        }
      });
    }

    const targetId = target?.getAttribute("data-favorite-station-id");
    const targetRect = target?.getBoundingClientRect();
    if (!targetId || !targetRect) return;

    const isHorizontal = cards.some(
      (card) =>
        card !== target &&
        Math.abs(card.getBoundingClientRect().top - targetRect.top) <
          targetRect.height / 2
    );
    const coordinate = isHorizontal ? event.clientX : event.clientY;
    const midpoint = isHorizontal
      ? targetRect.left + targetRect.width / 2
      : targetRect.top + targetRect.height / 2;
    const position = coordinate < midpoint ? "before" : "after";

    drag.targetId = targetId;
    drag.position = position;
    const targetIndex = cards.indexOf(target);
    const neighbor =
      cards[targetIndex + (position === "before" ? -1 : 1)];
    const neighborRect = neighbor?.getBoundingClientRect();
    const neighborIsInSameRow =
      neighborRect &&
      Math.abs(neighborRect.top - targetRect.top) < targetRect.height / 2;
    const markerSize = 6;

    let indicatorStyle;
    if (neighborRect && neighborIsInSameRow) {
      indicatorStyle = {
        left:
          (position === "before"
            ? neighborRect.right + targetRect.left
            : targetRect.right + neighborRect.left) /
            2 -
          markerSize / 2,
        top: targetRect.top,
        width: markerSize,
        height: targetRect.height,
      };
    } else if (neighborRect) {
      indicatorStyle = {
        left: targetRect.left,
        top:
          (position === "before"
            ? neighborRect.bottom + targetRect.top
            : targetRect.bottom + neighborRect.top) /
            2 -
          markerSize / 2,
        width: targetRect.width,
        height: markerSize,
      };
    } else {
      indicatorStyle = {
        left: targetRect.left,
        top: position === "before" ? targetRect.top - markerSize : targetRect.bottom,
        width: targetRect.width,
        height: markerSize,
      };
    }

    setFavoriteDropTarget({
      stationId: targetId,
      position,
      style: indicatorStyle,
    });
  };

  const finishFavoriteDrag = (event) => {
    const drag = favoriteDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (drag.sourceId !== drag.targetId && drag.position) {
      setFavoriteStations((favorites) => {
        const sourceIndex = favorites.findIndex(
          (station) => getStationId(station) === drag.sourceId
        );
        const targetIndex = favorites.findIndex(
          (station) => getStationId(station) === drag.targetId
        );
        if (sourceIndex === -1 || targetIndex === -1) return favorites;

        const reorderedFavorites = [...favorites];
        const [station] = reorderedFavorites.splice(sourceIndex, 1);
        let insertionIndex = targetIndex + (drag.position === "after" ? 1 : 0);
        if (sourceIndex < insertionIndex) insertionIndex -= 1;
        reorderedFavorites.splice(insertionIndex, 0, station);
        return reorderedFavorites;
      });
    }

    favoriteDragRef.current = null;
    setDraggedFavoriteId(null);
    setFavoriteDropTarget(null);
  };

  const cancelFavoriteDrag = () => {
    favoriteDragRef.current = null;
    setDraggedFavoriteId(null);
    setFavoriteDropTarget(null);
  };
  const handleDrawerOpen = () => {
    setOpen(true);
  };
  const scrollToTop = () => window.scrollTo(0, 0);

  const handleMenuItemClick = (index, strana) => {
    scrollToTop();
    setSelectedIndex(index);
    setSelectedCountry(strana);
    setSearchQuery("");
    setActiveView("stations");
    GetCountryStations(strana.name);
    setstranaDisplay(strana.name + " - " + strana.stationcount + " Stations");
    setOpen(false);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  const HandleSearch = (e) => {
    const query = e.target.value;
    scrollToTop();
    setSearchQuery(query);
    if (query.length > 0) {
      setSelectedCountry(null);
      setSelectedIndex(undefined);
    }
    if (query.length > 3) {
      setActiveView("stations");
      GetSearchStations(query);
    } else if (query.length === 0) {
      restoreStations();
    }
  };

  const restoreStations = () => {
    setActiveView("stations");
    if (selectedCountry) {
      GetCountryStations(selectedCountry.name);
      setstranaDisplay(
        selectedCountry.name + " - " + selectedCountry.stationcount + " Stations"
      );
    } else {
      GetLastClicksStations();
      setstranaDisplay("World Web Radio");
    }
  };

  const clearSearch = () => {
    if (searchQuery.length === 0) return;
    setSearchQuery("");
    restoreStations();
  };
  const GetSearchStations = async (myInnerStation) => {
    try {
      const response = await axios.request(
        "https://de1.api.radio-browser.info/json/stations/search?name=" +
          myInnerStation
      );
      setVisibleStationCount(STATION_BATCH_SIZE);
      setStations(response.data);
    } catch (e) {
      console.log("Error happens in HandleSearch - ", e);
    }
  };

  const GetCountryStations = async (myInnerStation) => {
    try {
      const response = await axios.request(
        "https://de1.api.radio-browser.info/json/stations/bycountry/" +
          myInnerStation
      );
      setVisibleStationCount(STATION_BATCH_SIZE);
      setStations(response.data);
    } catch (e) {
      console.log("Error happens in GetCountryStations - ", e);
    }
  };
  const GetLastClicksStations = async () => {
    try {
      const response = await axios.request(
        "https://de1.api.radio-browser.info/json/stations/lastclick/33"
      );
      setVisibleStationCount(STATION_BATCH_SIZE);
      setStations(response.data);
    } catch (e) {
      console.log("Error happens in GetLastClicksStations - ", e);
    }
  };

  const GetCountryList = async () => {
    try {
      const response = await axios.request(
        "https://de1.api.radio-browser.info/json/countries"
      );
      setCounties(response.data);
    } catch (e) {
      console.log("Error happens in GetCountryList - ", e);
    }
  };

  useEffect(() => {
    GetCountryList();
    GetLastClicksStations();
  }, []);

  var newWindow = window;
  const openInNewTab = (url, name, favicon) => {
    newWindow = window.open(url, "radio", "width=300,height=100");
    var tmp = newWindow.document;
    tmp.write("<html><head><title>" + name + "</title>");
    tmp.write("</head><body> ");
    tmp.write(
      "<audio id='audio' controls autoplay>    <source id='audioSource' src='" +
        url +
        " ' />  </audio>"
    );
    tmp.write("</body></html>");
    tmp.close();
  };

  const playMe = async (station) => {
    try {
      const audio = audioRef.current;
      if (!audio) {
        throw new Error("Audio player is not available");
      }

      const stationId = getStationId(station);
      if (
        playingStationId === stationId &&
        currentStation.url_resolved === station.url_resolved
      ) {
        if (audio.paused) {
          await audio.play();
          setIsPlaying(true);
        } else {
          audio.pause();
          setIsPlaying(false);
        }
        return;
      }

      const source = audio.querySelector("source");
      source.src = station.url_resolved;
      audio.crossOrigin = "anonymous";
      audio.load();
      setPlayingStationId(stationId);
      setCurrentStation(station);
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.log("Error happens in playMe - ", error);
      setIsPlaying(false);
    }
  };

  const filteredStations = useMemo(() => {
    const displayedStations =
      activeView === "favorites"
        ? favoriteStations
        : activeView === "current" && currentStation
        ? [currentStation]
        : stations;

    const orderedStations =
      activeView === "favorites"
        ? displayedStations
        : [...displayedStations].sort((a, b) => b.clickcount - a.clickcount);

    return orderedStations.filter(
      (station) => station.url_resolved.slice(-4) !== "m3u8"
    );
  }, [activeView, currentStation, favoriteStations, stations]);

  useEffect(() => {
    if (visibleStationCount >= filteredStations.length) return undefined;

    const sentinel = stationListEndRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleStationCount((count) =>
            Math.min(count + STATION_BATCH_SIZE, filteredStations.length)
          );
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [filteredStations.length, visibleStationCount]);

  const showFavorites = () => {
    scrollToTop();
    setActiveView("favorites");
    setVisibleStationCount(STATION_BATCH_SIZE);
    setSearchQuery("");
    setSelectedCountry(null);
    setSelectedIndex(undefined);
    setSearchOpen(false);
    setstranaDisplay("Favorite Stations");
    setOpen(false);
  };

  const showCurrentStation = () => {
    setActiveView("current");
    setVisibleStationCount(STATION_BATCH_SIZE);
    setSearchQuery("");
    setSearchOpen(false);
    setstranaDisplay(currentStation.name);
    setOpen(false);
  };

  const handleStationPlay = (station) => {
    setstranaDisplay(station.name);
    playMe(station);
  };

  // const onScroll = () => {
  //   console.log("scroll");
  //   if (window.innerHeight + window.pageYOffset >= document.body.offsetHeight) {
  //     alert("At the bottom!");
  //   }
  // };

  return (
    <div className={classes.root}>
      <CssBaseline />
      <AppBar
        position="fixed"
        className={clsx(classes.appBar, {
          [classes.appBarShift]: open,
        })}
      >
        <Toolbar
          style={{
            display: "flex",
            flexWrap: "nowrap",
            justifyContent: "space-between",
          }}
        >
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerOpen}
            edge="start"
            className={clsx(classes.menuButton, {
              [classes.hide]: open,
            })}
          >
            <MenuIcon />
          </IconButton>

          <div className={classes.stationInfo}>
            {currentStation ? (
              <ButtonBase
                className={classes.stationTitle}
                onClick={showCurrentStation}
              >
                <Typography variant="h6" noWrap>
                  {currentStation.name}
                </Typography>
              </ButtonBase>
            ) : (
              <Typography className={classes.stationTitle} variant="h6" noWrap>
                {stranaDisplay}
              </Typography>
            )}
            {currentStation && (
              <IconButton
                className={classes.playbackControl}
                aria-label={isPlaying ? "Pause station" : "Play station"}
                onClick={() => playMe(currentStation)}
              >
                {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
              </IconButton>
            )}
          </div>
          <audio id="audio" ref={audioRef}>
            <source id="audioSource" src="" />
          </audio>
          <div
            ref={searchContainerRef}
            className={clsx(classes.search, {
              [classes.searchCollapsed]: !searchOpen,
              [classes.searchExpanded]: searchOpen,
            })}
          >
            <div className={classes.searchIcon}>
              <SearchIcon />
            </div>
            <InputBase
              value={searchQuery}
              onChange={HandleSearch}
              onClick={clearSearch}
              onFocus={() => setDesktopSearchOpen(true)}
              onBlur={() => setDesktopSearchOpen(false)}
              placeholder="Search…"
              classes={{
                root: classes.inputRoot,
                input: classes.inputInput,
              }}
              inputProps={{ "aria-label": "search" }}
            />
            <IconButton
              className={classes.mobileSearchToggle}
              aria-label={searchOpen ? "Close search" : "Open search"}
              onClick={() => setSearchOpen((isOpen) => !isOpen)}
            >
              {searchOpen ? <ChevronRightIcon /> : <SearchIcon />}
            </IconButton>
            <IconButton
              className={clsx(classes.desktopSearchClose, {
                [classes.hide]: !desktopSearchOpen,
              })}
              aria-label="Close search"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                const input = searchContainerRef.current.querySelector("input");
                input.blur();
                setDesktopSearchOpen(false);
              }}
            >
              <ChevronRightIcon />
            </IconButton>
          </div>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        className={clsx(classes.drawer, {
          [classes.drawerOpen]: open,
          [classes.drawerClose]: !open,
        })}
        classes={{
          paper: clsx({
            [classes.drawerOpen]: open,
            [classes.drawerClose]: !open,
          }),
        }}
      >
        <div className={classes.toolbar}>
          <IconButton onClick={handleDrawerClose}>
            {theme.direction === "rtl" ? (
              <ChevronRightIcon />
            ) : (
              <ChevronLeftIcon />
            )}
          </IconButton>
        </div>
        <Divider />
        <List>
          <ListItem
            button
            selected={activeView === "favorites"}
            onClick={showFavorites}
          >
            <FavoriteIcon style={{ marginRight: 16 }} />
            <ListItemText primary={`Favorites (${favoriteStations.length})`} />
          </ListItem>
        </List>
        <Divider />
        <Accordion>
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="panel1a-content"
            id="panel1a-header"
          >
            <Typography className={classes.heading}>
              Radio by Country
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <List>
              {counties
                .sort((a, b) => b.stationcount - a.stationcount)
                .map((strana, index) => (
                  <ListItem
                    key={strana.name}
                    selected={index === selectedIndex}
                    button
                    onClick={() => handleMenuItemClick(index, strana)}
                  >
                    <ListItemText primary={strana.name} />
                    <ListItemText />
                  </ListItem>
                ))}
            </List>
          </AccordionDetails>
        </Accordion>
      </Drawer>
      <main className={classes.content}>
        <div className={classes.toolbar} />

        <div className="App">
          <Grid container className={classes.root} spacing={1}>
            <Grid item xs={12}>
              <Grid container justify="center" spacing={2}>
                {activeView === "favorites" && favoriteStations.length === 0 && (
                  <Typography variant="h6">
                    No favorite stations yet. Mark a station with the heart icon.
                  </Typography>
                )}
                {filteredStations
                  .slice(0, visibleStationCount)
                  .map((item) => {
                    const isCurrentStationCard =
                      currentStation &&
                      getStationId(item) === getStationId(currentStation);
                    const cardMetadata =
                      streamMetadata &&
                      streamMetadata.stationId === getStationId(item)
                        ? streamMetadata
                        : null;
                    const stationArtworkUrl =
                      item.favicon || RADIO_FALLBACK_IMAGE;
                    const trackArtworkUrl =
                      isCurrentStationCard && cardMetadata
                        ? cardMetadata.artworkUrl
                        : null;
                    const cardArtworkUrl =
                      trackArtworkUrl || stationArtworkUrl;

                    return (
                    <Card
                      className={clsx(classes.rootCard, {
                        [classes.favoriteDragging]:
                          getStationId(item) === draggedFavoriteId,
                      })}
                      key={getStationId(item)}
                      data-favorite-station-id={
                        activeView === "favorites"
                          ? getStationId(item)
                          : undefined
                      }
                    >
                      <div className={classes.details}>
                        <div className={classes.controls}>
                          <IconButton
                            className={classes.cardPlayButton}
                            aria-label={
                              playingStationId === getStationId(item) &&
                              isPlaying
                                ? `Pause ${item.name}`
                                : `Play ${item.name}`
                            }
                            onClick={() => {
                              handleStationPlay(item);
                            }}
                          >
                            {playingStationId === getStationId(item) &&
                            isPlaying ? (
                              <PauseCircleFilledIcon />
                            ) : (
                              <PlayCircleFilledIcon />
                            )}
                          </IconButton>
                          {activeView === "favorites" && (
                            <Tooltip title="Drag to reorder">
                              <IconButton
                                className={classes.favoriteDragHandle}
                                aria-label={`Reorder ${item.name}`}
                                onPointerDown={(event) =>
                                  startFavoriteDrag(event, item)
                                }
                                onPointerMove={updateFavoriteDrag}
                                onPointerUp={finishFavoriteDrag}
                                onPointerCancel={cancelFavoriteDrag}
                              >
                                <DragIndicatorIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Play in pop-up window">
                            <IconButton
                              className={classes.popupPlayButton}
                              aria-label="play/pause"
                              onClick={() => {
                                setstranaDisplay(item.name);
                                openInNewTab(
                                  item.url_resolved,
                                  item.name,
                                  item.favicon
                                );
                              }}
                            >
                              <OpenInNewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip
                            title={
                              isFavorite(item)
                                ? "Remove from favorites"
                                : "Add to favorites"
                            }
                          >
                            <IconButton
                              aria-label={
                                isFavorite(item)
                                  ? "Remove from favorites"
                                  : "Add to favorites"
                              }
                              onClick={() => toggleFavorite(item)}
                            >
                              {isFavorite(item) ? (
                                <FavoriteIcon />
                              ) : (
                                <FavoriteBorderIcon />
                              )}
                            </IconButton>
                          </Tooltip>
                        </div>
                        <CardContent className={classes.contentCard}>
                          <Typography
                            className={classes.stationCardName}
                            component="div"
                            variant="body1"
                          >
                            {item.name}
                          </Typography>
                          {isCurrentStationCard &&
                            cardMetadata &&
                            cardMetadata.title && (
                              <Typography
                                component="div"
                                variant="caption"
                                className={classes.trackTitle}
                              >
                                {cardMetadata.title}
                              </Typography>
                            )}
                        </CardContent>
                      </div>
                      <img
                        key={cardArtworkUrl}
                        onClick={() => window.open(item.homepage, "_blank")}
                        style={{ objectFit: "contain", cursor: "pointer" }}
                        src={cardArtworkUrl}
                        width="100"
                        height="100"
                        alt={
                          trackArtworkUrl
                            ? `${item.name} track artwork`
                            : item.name
                        }
                        onError={(event) => {
                          if (
                            trackArtworkUrl &&
                            !event.currentTarget.dataset.stationArtworkFallback
                          ) {
                            event.currentTarget.dataset.stationArtworkFallback =
                              "true";
                            event.currentTarget.src = stationArtworkUrl;
                            return;
                          }
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = RADIO_FALLBACK_IMAGE;
                        }}
                      ></img>
                    </Card>
                    );
                  })}
              </Grid>
            </Grid>
            {visibleStationCount < filteredStations.length && (
              <Grid
                item
                xs={12}
                ref={stationListEndRef}
                style={{ height: 1 }}
                aria-hidden="true"
              />
            )}
          </Grid>
        </div>
      </main>
      {activeView === "favorites" &&
        favoriteDropTarget &&
        favoriteDropTarget.stationId !== draggedFavoriteId && (
          <div
            className={classes.favoriteDropIndicator}
            style={favoriteDropTarget.style}
            aria-hidden="true"
          />
        )}
    </div>
  );
}
