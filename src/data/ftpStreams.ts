// Bundled and known FTP / BDIX media servers (with friendly names and folder shortcuts).
// Most BDIX/ISP FTP servers only open when connected to a matching ISP network.

export interface FtpEntry {
  name: string;
  url: string;
  cat: string;
  roots?: string[];
  isJellyfin?: boolean;
}

export const BUNDLED_FTP_ENTRIES: FtpEntry[] = [
  {
    "name": "Showtime (10.100.100.10:89)",
    "url": "http://10.100.100.10:89/",
    "cat": "Media"
  },
  {
    "name": "Showtime OneNet 12",
    "url": "http://10.100.100.12/",
    "cat": "Media"
  },
  {
    "name": "Showtime OneNet 13",
    "url": "http://10.100.100.13/",
    "cat": "Media"
  },
  {
    "name": "FTPS 10 (10.16.100.202)",
    "url": "http://10.16.100.202/",
    "cat": "Media",
    "roots": [
      "/ftps10/"
    ]
  },
  {
    "name": "FTPS 3 (10.16.100.206)",
    "url": "http://10.16.100.206/",
    "cat": "Media",
    "roots": [
      "/ftps3/"
    ]
  },
  {
    "name": "ICC FTP Server",
    "url": "http://10.16.100.244/",
    "cat": "Media"
  },
  {
    "name": "BAS PLAY",
    "url": "http://10.20.30.40/",
    "cat": "Media"
  },
  {
    "name": "Bijoy Media (Jellyfin)",
    "url": "http://10.20.30.50/",
    "cat": "Media",
    "isJellyfin": true
  },
  {
    "name": "Data FTP (103.195.1.50)",
    "url": "http://103.195.1.50/",
    "cat": "Media",
    "roots": [
      "/Data/"
    ]
  },
  {
    "name": "NAS1 Games & Media",
    "url": "http://103.81.104.98/",
    "cat": "Media",
    "roots": [
      "/DATA/NAS1/Games/",
      "/DATA/NAS1/"
    ]
  },
  {
    "name": "FTP Server (103.91.144.230)",
    "url": "http://103.91.144.230/",
    "cat": "Media"
  },
  {
    "name": "Taltola Net",
    "url": "http://146.196.48.10/",
    "cat": "Media"
  },
  {
    "name": "Taltola Media (Jellyfin)",
    "url": "http://146.196.48.9/",
    "cat": "Media",
    "isJellyfin": true
  },
  {
    "name": "ISP Media (15.1.1.10)",
    "url": "http://15.1.1.10/",
    "cat": "Media"
  },
  {
    "name": "Dhaka Flix 10 (Anime & Docs)",
    "url": "http://172.16.50.10/",
    "cat": "Dhaka Flix",
    "roots": [
      "/DHAKA-FLIX-10/Anime & Cartoon TV Series/",
      "/DHAKA-FLIX-10/Documentary/",
      "/DHAKA-FLIX-10/WWE & AEW Wrestling/",
      "/DHAKA-FLIX-10/Awards & TV Shows/"
    ]
  },
  {
    "name": "Dhaka Flix 12 (TV & Web Series)",
    "url": "http://172.16.50.12/",
    "cat": "Dhaka Flix",
    "roots": [
      "/DHAKA-FLIX-12/TV-WEB-Series/"
    ]
  },
  {
    "name": "Dhaka Flix 14 (1080p Movies & Korean)",
    "url": "http://172.16.50.14/",
    "cat": "Dhaka Flix",
    "roots": [
      "/DHAKA-FLIX-14/English Movies (1080p)/",
      "/DHAKA-FLIX-14/Hindi Movies/",
      "/DHAKA-FLIX-14/SOUTH INDIAN MOVIES/South Movies/",
      "/DHAKA-FLIX-14/SOUTH INDIAN MOVIES/Hindi Dubbed/",
      "/DHAKA-FLIX-14/Animation Movies (1080p)/",
      "/DHAKA-FLIX-14/IMDb Top-250 Movies/",
      "/DHAKA-FLIX-14/KOREAN TV & WEB Series/"
    ]
  },
  {
    "name": "Dhaka Flix 7 (Movies)",
    "url": "http://172.16.50.7/",
    "cat": "Dhaka Flix",
    "roots": [
      "/DHAKA-FLIX-7/English Movies/",
      "/DHAKA-FLIX-7/Kolkata Bangla Movies/",
      "/DHAKA-FLIX-7/Foreign Language Movies/",
      "/DHAKA-FLIX-7/3D Movies/"
    ]
  },
  {
    "name": "Dhaka Flix 8 (Games & Software)",
    "url": "http://172.16.50.8/",
    "cat": "Dhaka Flix",
    "roots": [
      "/DHAKA-FLIX-8/PC Games/",
      "/DHAKA-FLIX-8/Android Games/",
      "/DHAKA-FLIX-8/Console Games/",
      "/DHAKA-FLIX-8/Software/"
    ]
  },
  {
    "name": "S1D1 (172.27.27.124)",
    "url": "http://172.27.27.124/",
    "cat": "Media",
    "roots": [
      "/s1d1/"
    ]
  },
  {
    "name": "2TB1 (172.27.27.250)",
    "url": "http://172.27.27.250/",
    "cat": "Media",
    "roots": [
      "/2TB1/"
    ]
  },
  {
    "name": "2TB2 (172.27.27.251)",
    "url": "http://172.27.27.251/",
    "cat": "Media",
    "roots": [
      "/2TB2/"
    ]
  },
  {
    "name": "2TB2 (172.27.27.252)",
    "url": "http://172.27.27.252/",
    "cat": "Media",
    "roots": [
      "/2TB2/"
    ]
  },
  {
    "name": "2TB4 (172.27.27.26)",
    "url": "http://172.27.27.26/",
    "cat": "Media",
    "roots": [
      "/2TB4/"
    ]
  },
  {
    "name": "NAS Media (198.20.20.20)",
    "url": "http://198.20.20.20/",
    "cat": "Media",
    "roots": [
      "/NAS1/Bollywood_South_Indian_Movies/Bollywood_Movies/",
      "/NAS1/Movies_Collection/Hollywood_Movies/",
      "/NAS1/Movies_Collection/Bangla_Collection/Indian_Bangla_Movies/",
      "/NAS1/Movies_Collection/Animation_Movies/",
      "/NAS1/NAS2/TV_Web_Series/English_Dual_Audio_Series/"
    ]
  },
  {
    "name": "Khulnaflix (Bokasoka)",
    "url": "http://bokasoka.net/",
    "cat": "Media",
    "roots": [
      "/NAS1/"
    ]
  },
  {
    "name": "Cinemabazar",
    "url": "http://cinemabazar.net/",
    "cat": "Media",
    "roots": [
      "/DATA/NAS1/"
    ]
  },
  {
    "name": "CinePlex BD",
    "url": "http://cineplexbd.net/",
    "cat": "Media"
  },
  {
    "name": "Timenai (Speed Tech)",
    "url": "http://come2speed.com/",
    "cat": "Media"
  },
  {
    "name": "Midiplex HD FTP",
    "url": "http://ftp.midiplexhd.com/",
    "cat": "Media"
  },
  {
    "name": "CircleFTP 11 (Files)",
    "url": "http://ftp11.circleftp.net/",
    "cat": "CircleFTP",
    "roots": [
      "/FILE/"
    ]
  },
  {
    "name": "CircleFTP 12 (TV Series)",
    "url": "http://ftp12.circleftp.net/",
    "cat": "CircleFTP",
    "roots": [
      "/FILE/English & Foreign TV Series/"
    ]
  },
  {
    "name": "CircleFTP 13 (South & Dubbed)",
    "url": "http://ftp13.circleftp.net/",
    "cat": "CircleFTP",
    "roots": [
      "/FILE/Tamil Telugu & Others/",
      "/FILE/Hindi Dubbed Movies/",
      "/FILE/Tamil Telugu & Others Hindi Dubbed/"
    ]
  },
  {
    "name": "CircleFTP 2",
    "url": "http://ftp2.circleftp.net/",
    "cat": "CircleFTP"
  },
  {
    "name": "CircleFTP 3",
    "url": "http://ftp3.circleftp.net/",
    "cat": "CircleFTP"
  },
  {
    "name": "CircleFTP 5 (Animation & Docs)",
    "url": "http://ftp5.circleftp.net/",
    "cat": "CircleFTP",
    "roots": [
      "/FILE/Animation Movies/",
      "/FILE/Animation Dubbed Movies/",
      "/FILE/Foreign Language Movies/",
      "/FILE/English Awards Show/",
      "/FILE/WWE Wrestling/",
      "/FILE/Documentary/"
    ]
  },
  {
    "name": "CircleFTP 7 (TV Series)",
    "url": "http://ftp7.circleftp.net/",
    "cat": "CircleFTP",
    "roots": [
      "/FILE/English & Foreign TV Series/"
    ]
  },
  {
    "name": "FTPBD Emby / Media",
    "url": "http://media.ftpbd.net:8096/",
    "cat": "FTPBD",
    "isJellyfin": true
  },
  {
    "name": "XenialBB Media (Jellyfin)",
    "url": "http://media.xenialbb.net/",
    "cat": "Media",
    "isJellyfin": true
  },
  {
    "name": "BAS PLAY (basnetbd)",
    "url": "http://movie.basnetbd.com/",
    "cat": "Media"
  },
  {
    "name": "FTPBD Server 4",
    "url": "http://server4.ftpbd.net/",
    "cat": "FTPBD"
  },
  {
    "name": "CinePlex BD (www)",
    "url": "http://www.cineplexbd.net/",
    "cat": "Media"
  },
  {
    "name": "Speed Tech Online",
    "url": "http://www.come2speed.com/",
    "cat": "Media"
  },
  {
    "name": "Friends Online",
    "url": "http://www.friendsonlinebd.com/",
    "cat": "Media"
  },
  {
    "name": "Net Online",
    "url": "http://www.netonlinebd.com/",
    "cat": "Media"
  },
  {
    "name": "StarplexBD (Stargate)",
    "url": "http://www.stargatebd.net/",
    "cat": "Media"
  },
  {
    "name": "Binimoy Net",
    "url": "https://binimoynet.com/",
    "cat": "Media"
  },
  {
    "name": "DiscoveryFTP CDN 1",
    "url": "https://cdn1.discoveryftp.net/",
    "cat": "Discovery"
  },
  {
    "name": "DiscoveryFTP CDN 2",
    "url": "https://cdn2.discoveryftp.net/",
    "cat": "Discovery"
  },
  {
    "name": "DiscoveryFTP CDN 3",
    "url": "https://cdn3.discoveryftp.net/",
    "cat": "Discovery"
  },
  {
    "name": "CTGFun Data",
    "url": "https://data.ctgfun.com/",
    "cat": "CTGFun"
  },
  {
    "name": "CTGFun DL",
    "url": "https://dl.ctgfun.com/",
    "cat": "CTGFun"
  },
  {
    "name": "D-Net Service",
    "url": "https://dnetbd.com/",
    "cat": "Media"
  },
  {
    "name": "DreamNet BD",
    "url": "https://dreamnetbd.com/",
    "cat": "Media"
  },
  {
    "name": "FlixHub Movies & Series",
    "url": "https://flixhub.net/",
    "cat": "Media"
  },
  {
    "name": "PlusNet BD FTP",
    "url": "https://fs.plus.net.bd/",
    "cat": "Media"
  },
  {
    "name": "CTGFun FTP",
    "url": "https://ftp.ctgfun.com/",
    "cat": "CTGFun"
  },
  {
    "name": "MultiMovies (HD)",
    "url": "https://m1.multimovies.bar/",
    "cat": "Media"
  },
  {
    "name": "CTGFun / Ctgmovies",
    "url": "https://media.ctgfun.com/",
    "cat": "CTGFun"
  },
  {
    "name": "CTGFun Movies",
    "url": "https://movie.ctgfun.com/",
    "cat": "CTGFun"
  },
  {
    "name": "FTPBD Server 1",
    "url": "https://server1.ftpbd.net/",
    "cat": "FTPBD",
    "roots": [
      "/FTP-1/"
    ]
  },
  {
    "name": "Timepassbd (Skyview)",
    "url": "https://skyviewonlineltd.com/",
    "cat": "Media"
  },
  {
    "name": "SunPlex Data Centre",
    "url": "https://storage.sunplex.net:8443/",
    "cat": "Media"
  },
  {
    "name": "Moviehub (Grameen Cybernet)",
    "url": "https://www.citechco.net/",
    "cat": "Media"
  },
  {
    "name": "Citycloud (Citycom)",
    "url": "https://www.citycomnetwork.com.bd/",
    "cat": "Media"
  },
  {
    "name": "CNetwork Uttara",
    "url": "https://www.cnetworkbd.net/",
    "cat": "Media"
  }
];

export const KNOWN_FTP_ENTRIES: FtpEntry[] = [
  {
    "name": "10.16.100.202/ftps10",
    "url": "http://10.16.100.202/ftps10",
    "cat": "Media"
  },
  {
    "name": "10.16.100.206/ftps3",
    "url": "http://10.16.100.206/ftps3",
    "cat": "Media"
  },
  {
    "name": "10.16.100.241/ftps3d1",
    "url": "http://10.16.100.241/ftps3d1",
    "cat": "Media"
  },
  {
    "name": "10.16.100.241/ftps3d10",
    "url": "http://10.16.100.241/ftps3d10",
    "cat": "Media"
  },
  {
    "name": "10.16.100.241/ftps3d3",
    "url": "http://10.16.100.241/ftps3d3",
    "cat": "Media"
  },
  {
    "name": "10.16.100.241/ftps3d4",
    "url": "http://10.16.100.241/ftps3d4",
    "cat": "Media"
  },
  {
    "name": "10.16.100.241/ftps3d5",
    "url": "http://10.16.100.241/ftps3d5",
    "cat": "Media"
  },
  {
    "name": "10.16.100.241/ftps3d6",
    "url": "http://10.16.100.241/ftps3d6",
    "cat": "Media"
  },
  {
    "name": "10.16.100.241/ftps3d7",
    "url": "http://10.16.100.241/ftps3d7",
    "cat": "Media"
  },
  {
    "name": "10.16.100.241/ftps3d8",
    "url": "http://10.16.100.241/ftps3d8",
    "cat": "Media"
  },
  {
    "name": "10.16.100.241/ftps3d9",
    "url": "http://10.16.100.241/ftps3d9",
    "cat": "Media"
  },
  {
    "name": "10.16.100.245/ftps2d1",
    "url": "http://10.16.100.245/ftps2d1",
    "cat": "Media"
  },
  {
    "name": "10.16.100.245/ftps2d2",
    "url": "http://10.16.100.245/ftps2d2",
    "cat": "Media"
  },
  {
    "name": "10.16.100.245/ftps2d3",
    "url": "http://10.16.100.245/ftps2d3",
    "cat": "Media"
  },
  {
    "name": "10.16.100.245/ftps2d4",
    "url": "http://10.16.100.245/ftps2d4",
    "cat": "Media"
  },
  {
    "name": "10.16.100.246/ftps4d1",
    "url": "http://10.16.100.246/ftps4d1",
    "cat": "Media"
  },
  {
    "name": "10.16.100.246/ftps4d2",
    "url": "http://10.16.100.246/ftps4d2",
    "cat": "Media"
  },
  {
    "name": "10.16.100.246/ftps4d3",
    "url": "http://10.16.100.246/ftps4d3",
    "cat": "Media"
  },
  {
    "name": "10.16.100.246/ftps4d4",
    "url": "http://10.16.100.246/ftps4d4",
    "cat": "Media"
  },
  {
    "name": "10.16.100.248/ftps6d1",
    "url": "http://10.16.100.248/ftps6d1",
    "cat": "Media"
  },
  {
    "name": "10.16.100.248/ftps6d2",
    "url": "http://10.16.100.248/ftps6d2",
    "cat": "Media"
  },
  {
    "name": "10.16.100.248/ftps6d3",
    "url": "http://10.16.100.248/ftps6d3",
    "cat": "Media"
  },
  {
    "name": "10.16.100.248/ftps6d4",
    "url": "http://10.16.100.248/ftps6d4",
    "cat": "Media"
  },
  {
    "name": "10.16.100.248/ftps6d5",
    "url": "http://10.16.100.248/ftps6d5",
    "cat": "Media"
  },
  {
    "name": "10.16.100.250/ftps10d2",
    "url": "http://10.16.100.250/ftps10d2",
    "cat": "Media"
  },
  {
    "name": "10.16.100.251/ftps11d1",
    "url": "http://10.16.100.251/ftps11d1",
    "cat": "Media"
  },
  {
    "name": "10.16.100.251/ftps11d2",
    "url": "http://10.16.100.251/ftps11d2",
    "cat": "Media"
  },
  {
    "name": "103.107.160.37/FTP/Movies",
    "url": "http://103.107.160.37/FTP/Movies",
    "cat": "Media"
  },
  {
    "name": "103.107.160.37/FTP/TVSeries",
    "url": "http://103.107.160.37/FTP/TVSeries",
    "cat": "Media"
  },
  {
    "name": "103.133.142.2/ftp/Disk1/Software-E-Books",
    "url": "http://103.133.142.2/ftp/Disk1/Software-E-Books",
    "cat": "Media"
  },
  {
    "name": "103.133.142.2/ftp/disk7",
    "url": "http://103.133.142.2/ftp/disk7",
    "cat": "Media"
  },
  {
    "name": "103.199.155.150/ftpdata",
    "url": "http://103.199.155.150/ftpdata",
    "cat": "Media"
  },
  {
    "name": "103.222.20.150/ftpdata",
    "url": "http://103.222.20.150/ftpdata",
    "cat": "Media"
  },
  {
    "name": "103.91.144.230/ftpdata",
    "url": "http://103.91.144.230/ftpdata",
    "cat": "Media"
  },
  {
    "name": "124.6.236.254/ftpdata1",
    "url": "http://124.6.236.254/ftpdata1",
    "cat": "Media"
  },
  {
    "name": "amaderftp.net",
    "url": "http://amaderftp.net",
    "cat": "Media"
  },
  {
    "name": "asianftp.com",
    "url": "http://asianftp.com",
    "cat": "Media"
  },
  {
    "name": "bdbroadband.com/ftp",
    "url": "http://bdbroadband.com/ftp",
    "cat": "Media"
  },
  {
    "name": "cdn.linkftp.com",
    "url": "http://cdn.linkftp.com",
    "cat": "Media"
  },
  {
    "name": "cds1.discoveryftp.net",
    "url": "http://cds1.discoveryftp.net",
    "cat": "Discovery"
  },
  {
    "name": "cds2.discoveryftp.net",
    "url": "http://cds2.discoveryftp.net",
    "cat": "Discovery"
  },
  {
    "name": "cds3.discoveryftp.net",
    "url": "http://cds3.discoveryftp.net",
    "cat": "Discovery"
  },
  {
    "name": "circleftp.net",
    "url": "http://circleftp.net",
    "cat": "CircleFTP"
  },
  {
    "name": "dflix.discoveryftp.net",
    "url": "http://dflix.discoveryftp.net",
    "cat": "Discovery"
  },
  {
    "name": "dflix.discoveryftp.net/m",
    "url": "http://dflix.discoveryftp.net/m",
    "cat": "Discovery"
  },
  {
    "name": "dhakaftp.com",
    "url": "http://dhakaftp.com",
    "cat": "Media"
  },
  {
    "name": "dhakaftp.com/Data",
    "url": "http://dhakaftp.com/Data",
    "cat": "Media"
  },
  {
    "name": "discoveryftp.net",
    "url": "http://discoveryftp.net",
    "cat": "Discovery"
  },
  {
    "name": "emby.circleftp.net",
    "url": "http://emby.circleftp.net",
    "cat": "CircleFTP"
  },
  {
    "name": "emby.circleftp.net",
    "url": "http://emby.circleftp.net:8096",
    "cat": "CircleFTP"
  },
  {
    "name": "f4cineplex.myftp.org",
    "url": "http://f4cineplex.myftp.org",
    "cat": "Media"
  },
  {
    "name": "focusflix.com/ftp",
    "url": "http://focusflix.com/ftp",
    "cat": "Media"
  },
  {
    "name": "fs.rangdhanu.live/FTP1",
    "url": "http://fs.rangdhanu.live/FTP1",
    "cat": "Media"
  },
  {
    "name": "ftp.alphamediazone.com",
    "url": "http://ftp.alphamediazone.com",
    "cat": "Media"
  },
  {
    "name": "ftp.com.bd",
    "url": "http://ftp.com.bd",
    "cat": "Media"
  },
  {
    "name": "ftp.daffodilnet.com",
    "url": "http://ftp.daffodilnet.com",
    "cat": "Media"
  },
  {
    "name": "ftp.mcnbd.com",
    "url": "http://ftp.mcnbd.com",
    "cat": "Media"
  },
  {
    "name": "ftp.sonybd.com",
    "url": "http://ftp.sonybd.com",
    "cat": "Media"
  },
  {
    "name": "ftp.timepassbd.live",
    "url": "http://ftp.timepassbd.live",
    "cat": "Media"
  },
  {
    "name": "ftp1.aliflailabd.com",
    "url": "http://ftp1.aliflailabd.com",
    "cat": "Media"
  },
  {
    "name": "ftp1.circleftp.net",
    "url": "http://ftp1.circleftp.net",
    "cat": "CircleFTP"
  },
  {
    "name": "ftp4.circleftp.net",
    "url": "http://ftp4.circleftp.net",
    "cat": "CircleFTP"
  },
  {
    "name": "ftpbd.com",
    "url": "http://ftpbd.com",
    "cat": "FTPBD"
  },
  {
    "name": "ftpbd.net",
    "url": "http://ftpbd.net",
    "cat": "FTPBD"
  },
  {
    "name": "ftpmovieserver.com",
    "url": "http://ftpmovieserver.com",
    "cat": "Media"
  },
  {
    "name": "ftpweb.mazedanetworks.net",
    "url": "http://ftpweb.mazedanetworks.net",
    "cat": "Media"
  },
  {
    "name": "hd.circleftp.net",
    "url": "http://hd.circleftp.net",
    "cat": "CircleFTP"
  },
  {
    "name": "media.ftpbd.net",
    "url": "http://media.ftpbd.net",
    "cat": "FTPBD"
  },
  {
    "name": "movies.discoveryftp.net",
    "url": "http://movies.discoveryftp.net",
    "cat": "Discovery"
  },
  {
    "name": "new.circleftp.net",
    "url": "http://new.circleftp.net",
    "cat": "CircleFTP"
  },
  {
    "name": "old.circleftp.net",
    "url": "http://old.circleftp.net",
    "cat": "CircleFTP"
  },
  {
    "name": "play.linkftp.com",
    "url": "http://play.linkftp.com",
    "cat": "Media"
  },
  {
    "name": "quickonlineftp.com",
    "url": "http://quickonlineftp.com",
    "cat": "Media"
  },
  {
    "name": "server1.ftpbd.net",
    "url": "http://server1.ftpbd.net",
    "cat": "FTPBD"
  },
  {
    "name": "server1.ftpbd.net/FTP-1",
    "url": "http://server1.ftpbd.net/FTP-1",
    "cat": "FTPBD"
  },
  {
    "name": "server2.ftpbd.net",
    "url": "http://server2.ftpbd.net",
    "cat": "FTPBD"
  },
  {
    "name": "server2.ftpbd.net/FTP-2",
    "url": "http://server2.ftpbd.net/FTP-2",
    "cat": "FTPBD"
  },
  {
    "name": "server3.ftpbd.net",
    "url": "http://server3.ftpbd.net",
    "cat": "FTPBD"
  },
  {
    "name": "server3.ftpbd.net/FTP-3",
    "url": "http://server3.ftpbd.net/FTP-3",
    "cat": "FTPBD"
  },
  {
    "name": "server4.ftpbd.net/FTP-4",
    "url": "http://server4.ftpbd.net/FTP-4",
    "cat": "FTPBD"
  },
  {
    "name": "server5.ftpbd.net",
    "url": "http://server5.ftpbd.net",
    "cat": "FTPBD"
  },
  {
    "name": "server5.ftpbd.net/FTP-5",
    "url": "http://server5.ftpbd.net/FTP-5",
    "cat": "FTPBD"
  },
  {
    "name": "skynet.com.bd/FTP",
    "url": "http://skynet.com.bd/FTP",
    "cat": "Media"
  },
  {
    "name": "www.dnftpbd.com",
    "url": "http://www.dnftpbd.com",
    "cat": "FTPBD"
  },
  {
    "name": "www.furiousnet.net/ftp",
    "url": "http://www.furiousnet.net/ftp",
    "cat": "Media"
  },
  {
    "name": "www.oitbd.net/ftp",
    "url": "http://www.oitbd.net/ftp",
    "cat": "Media"
  },
  {
    "name": "www.tnetftp.com",
    "url": "http://www.tnetftp.com",
    "cat": "Media"
  },
  {
    "name": "activembd.com/internet/ftp-server",
    "url": "https://activembd.com/internet/ftp-server",
    "cat": "Media"
  },
  {
    "name": "dreamnetbd.com/SERVER/FTP.html",
    "url": "https://dreamnetbd.com/SERVER/FTP.html",
    "cat": "Media"
  },
  {
    "name": "dreamnetbd.com/SERVER/FTP_2.html",
    "url": "https://dreamnetbd.com/SERVER/FTP_2.html",
    "cat": "Media"
  },
  {
    "name": "ftp1.bdix.com.bd",
    "url": "https://ftp1.bdix.com.bd",
    "cat": "Media"
  },
  {
    "name": "ftp2.bdix.com.bd",
    "url": "https://ftp2.bdix.com.bd",
    "cat": "Media"
  },
  {
    "name": "ftp3.bdix.com.bd",
    "url": "https://ftp3.bdix.com.bd",
    "cat": "Media"
  },
  {
    "name": "ftp4.bdix.com.bd",
    "url": "https://ftp4.bdix.com.bd",
    "cat": "Media"
  },
  {
    "name": "ftp5.bdix.com.bd",
    "url": "https://ftp5.bdix.com.bd",
    "cat": "Media"
  },
  {
    "name": "greenbytes.net.bd/ftp-bdix",
    "url": "https://greenbytes.net.bd/ftp-bdix",
    "cat": "Media"
  },
  {
    "name": "new.circleftp.net",
    "url": "https://new.circleftp.net",
    "cat": "CircleFTP"
  },
  {
    "name": "rapidnetbd.com/FTP.html",
    "url": "https://rapidnetbd.com/FTP.html",
    "cat": "Media"
  },
  {
    "name": "samftp.com",
    "url": "https://samftp.com",
    "cat": "Media"
  },
  {
    "name": "srnetworks.webs.com/ftp-live-tv",
    "url": "https://srnetworks.webs.com/ftp-live-tv",
    "cat": "Media"
  },
  {
    "name": "www.anosbd.com/ftp",
    "url": "https://www.anosbd.com/ftp",
    "cat": "Media"
  },
  {
    "name": "www.mojarftp.com",
    "url": "https://www.mojarftp.com",
    "cat": "Media"
  },
  {
    "name": "www.skynet.com.bd/ftp",
    "url": "https://www.skynet.com.bd/ftp",
    "cat": "Media"
  },
  {
    "name": "www.yellownetbd.com/ftp",
    "url": "https://www.yellownetbd.com/ftp",
    "cat": "Media"
  }
];
