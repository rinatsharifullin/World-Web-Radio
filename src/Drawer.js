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
import Popover from "@material-ui/core/Popover";
import Slider from "@material-ui/core/Slider";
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
import Accordion from "@material-ui/core/Accordion";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import { useEffect, useMemo, useRef, useState } from "react";
import PauseIcon from "@material-ui/icons/Pause";
import FavoriteIcon from "@material-ui/icons/Favorite";
import FavoriteBorderIcon from "@material-ui/icons/FavoriteBorder";
import VolumeDownIcon from "@material-ui/icons/VolumeDown";
import VolumeOffIcon from "@material-ui/icons/VolumeOff";
import VolumeUpIcon from "@material-ui/icons/VolumeUp";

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
  volumePopoverContent: {
    width: 180,
    padding: theme.spacing(2),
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
  },
  details: {
    display: "flex",
    flexDirection: "column",
  },
  controls: {
    display: "flex",
    alignItems: "center",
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
  const audioContextRef = useRef(null);
  const gainNodeRef = useRef(null);
  const [volume, setVolume] = useState(1);
  const [volumeAnchorEl, setVolumeAnchorEl] = useState(null);
  const [playingStationId, setPlayingStationId] = useState(null);
  const [currentStation, setCurrentStation] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [streamMetadata, setStreamMetadata] = useState(null);
  const [visibleStationCount, setVisibleStationCount] = useState(
    STATION_BATCH_SIZE
  );
  const stationListEndRef = useRef(null);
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
        setStreamMetadata({
          stationId,
          title: title || null,
          loading: false,
          error: false,
        });
      } catch (error) {
        if (cancelled) return;
        console.error("Unable to retrieve live track metadata", error);
        setStreamMetadata({
          stationId,
          title: null,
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

  const prepareAudioOutput = async (audio) => {
    const AudioContextConstructor =
      window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      audio.volume = volume;
      return;
    }

    if (!audioContextRef.current) {
      const audioContext = new AudioContextConstructor();
      const source = audioContext.createMediaElementSource(audio);
      const gainNode = audioContext.createGain();
      source.connect(gainNode);
      gainNode.connect(audioContext.destination);
      audioContextRef.current = audioContext;
      gainNodeRef.current = gainNode;
    }

    audio.volume = 1;
    gainNodeRef.current.gain.setValueAtTime(
      volume,
      audioContextRef.current.currentTime
    );
    if (audioContextRef.current.state === "suspended") {
      await audioContextRef.current.resume();
    }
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
          await prepareAudioOutput(audio);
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
      await prepareAudioOutput(audio);
      setPlayingStationId(stationId);
      setCurrentStation(station);
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.log("Error happens in playMe - ", error);
      setIsPlaying(false);
    }
  };

  const handleVolumeChange = (_event, value) => {
    const nextVolume = value / 100;
    setVolume(nextVolume);
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setValueAtTime(
        nextVolume,
        audioContextRef.current.currentTime
      );
    } else if (audioRef.current) {
      audioRef.current.volume = nextVolume;
    }
  };

  const filteredStations = useMemo(() => {
    const displayedStations =
      activeView === "favorites"
        ? favoriteStations
        : activeView === "current" && currentStation
        ? [currentStation]
        : stations;

    return [...displayedStations]
      .sort((a, b) => b.clickcount - a.clickcount)
      .filter((station) => station.url_resolved.slice(-4) !== "m3u8");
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
            {currentStation && (
              <IconButton
                className={classes.playbackControl}
                aria-label="Adjust volume"
                aria-haspopup="true"
                aria-expanded={Boolean(volumeAnchorEl)}
                aria-controls={volumeAnchorEl ? "volume-controls" : undefined}
                title={`Volume ${Math.round(volume * 100)}%`}
                onClick={(event) => setVolumeAnchorEl(event.currentTarget)}
              >
                {volume === 0 ? (
                  <VolumeOffIcon />
                ) : volume <= 0.5 ? (
                  <VolumeDownIcon />
                ) : (
                  <VolumeUpIcon />
                )}
              </IconButton>
            )}
          </div>
          <Popover
            id="volume-controls"
            open={Boolean(volumeAnchorEl)}
            anchorEl={volumeAnchorEl}
            onClose={() => setVolumeAnchorEl(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            transformOrigin={{ vertical: "top", horizontal: "center" }}
          >
            <div className={classes.volumePopoverContent}>
              <Typography id="volume-slider-label" variant="body2">
                Volume {Math.round(volume * 100)}%
              </Typography>
              <Slider
                aria-labelledby="volume-slider-label"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                onChange={handleVolumeChange}
                valueLabelDisplay="auto"
              />
            </div>
          </Popover>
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

                    return (
                    <Card
                      className={classes.rootCard}
                      key={getStationId(item)}
                    >
                      <div className={classes.details}>
                        <div className={classes.controls}>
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
                          <IconButton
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
                              <PauseIcon />
                            ) : (
                              <PlayArrowIcon />
                            )}
                          </IconButton>
                          <Tooltip title="Play in pop-up window">
                            <IconButton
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
                        </div>
                        <CardContent className={classes.contentCard}>
                          <Typography component="div" variant="body1">
                            {item.name}
                          </Typography>
                          {isCurrentStationCard &&
                            cardMetadata &&
                            cardMetadata.title && (
                              <Typography
                                component="div"
                                variant="caption"
                                noWrap
                              >
                                {cardMetadata.title}
                              </Typography>
                            )}
                        </CardContent>
                      </div>
                      <img
                        onClick={() => window.open(item.homepage, "_blank")}
                        style={{ objectFit: "contain", cursor: "pointer" }}
                        src={item.favicon || RADIO_FALLBACK_IMAGE}
                        width="100"
                        height="100"
                        alt={item.name}
                        onError={(event) => {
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
    </div>
  );
}
