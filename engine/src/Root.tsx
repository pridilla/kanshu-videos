import React from 'react';
import { Composition, continueRender, delayRender, getInputProps, staticFile } from 'remotion';
import { ToneVideo } from './ToneVideo';
import { KanshuAppOutro } from './components/AppOutro';
import { EtymologyTemplate, EtymologyConfig } from './templates/EtymologyTemplate';
import { FPS, WIDTH, HEIGHT, TOTAL_FRAMES } from './shared/constants';

// Load default Video #3 config for fallback rendering
import defaultXiuConfig from '../../content/03_etymology_xiu/config.json';
import bangzhuConfig from '../../content/04_etymology_bangzhu/config.json';
import pengyouConfig from '../../content/05_etymology_pengyou/config.json';
import aiqingConfig from '../../content/06_etymology_aiqing/config.json';
import wangjiConfig from '../../content/07_etymology_wangji/config.json';
import jieshaoConfig from '../../content/08_etymology_jieshao/config.json';
import kaishiConfig from '../../content/09_etymology_kaishi/config.json';
import xihuanConfig from '../../content/10_etymology_xihuan/config.json';
import dongxiConfig from '../../content/11_etymology_dongxi/config.json';
import chicuConfig from '../../content/11_etymology_chicu/config.json';
import daraoConfig from '../../content/12_etymology_darao/config.json';
import mashangConfig from '../../content/13_etymology_mashang/config.json';
import jiayouConfig from '../../content/15_etymology_jiayou/config.json';
import { MaodunMasterComposition, MAODUN_TOTAL_FRAMES } from './scenes/MaodunMasterComposition';
import { MoyuEpisodeComposition, MOYU_TOTAL_FRAMES } from './scenes/MoyuEpisodeComposition';
import { ChicuEpisodeComposition, CHICU_TOTAL_FRAMES } from './scenes/ChicuEpisodeComposition';
import { GreenHatComposition, GREEN_HAT_TOTAL_FRAMES } from './scenes/GreenHatComposition';
import { SlovakiaInequalityVideo, SWISS_TOTAL_FRAMES, SWISS_FPS } from './scenes/swiss/SlovakiaInequalityVideo';
import { Meme100DaysComposition, MEME_TOTAL_FRAMES } from './scenes/Meme100DaysComposition';
import { HotWaterAnimeCut1, HOT_WATER_CUT1_FRAMES } from './scenes/HotWaterAnimeCut1';
import { HotWaterAnimeSmashCut, SMASH_CUT_TOTAL_FRAMES } from './scenes/HotWaterAnimeSmashCut';
import { HotWaterEpisodeComposition, HOT_WATER_TOTAL_FRAMES } from './scenes/HotWaterEpisodeComposition';
import { BangzhuMasterCinematicComposition, BANGZHU_MASTER_FRAMES } from './scenes/BangzhuMasterCinematicComposition';
import { DecodeChallengeComposition } from './scenes/decode_challenge/DecodeChallengeComposition';
import { BookWalkthroughComposition } from './scenes/book_walkthrough/BookWalkthroughComposition';

// ────────────────────────────────────────────────────────────
// FONT LOADER GUARD
// ────────────────────────────────────────────────────────────

const FontLoader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = React.useState(() => delayRender('Loading Fonts'));

  React.useEffect(() => {
    const preconnect = document.createElement('link');
    preconnect.href = 'https://fonts.googleapis.com';
    preconnect.rel = 'preconnect';
    document.head.appendChild(preconnect);

    const preconnect2 = document.createElement('link');
    preconnect2.href = 'https://fonts.gstatic.com';
    preconnect2.rel = 'preconnect';
    preconnect2.crossOrigin = 'anonymous';
    document.head.appendChild(preconnect2);

    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Finger+Paint&family=Inter:wght@400;600;700;800;900&family=Noto+Sans+SC:wght@400;700;900&family=Roboto:ital,wght@0,400;0,500;0,700;1,400&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    // Add local @font-face style rule that maps all font-weight variants (400 to 900) to Finger Paint
    const style = document.createElement('style');
    style.innerHTML = `
      @font-face {
        font-family: 'Finger Paint';
        src: url('${staticFile('fonts/FingerPaint-Regular.woff2')}') format('woff2');
        font-weight: 100 900;
        font-style: normal;
        font-display: block;
      }
      @font-face {
        font-family: 'ZCOOL KuaiLe';
        src: url('${staticFile('fonts/ZCOOLKuaiLe-Regular.ttf')}') format('truetype');
        font-weight: 400 900;
        font-style: normal;
        font-display: block;
      }
      @font-face {
        font-family: 'Bangers';
        src: url('${staticFile('fonts/Bangers-Regular.ttf')}') format('truetype');
        font-weight: 400;
        font-style: normal;
        font-display: block;
      }
    `;
    document.head.appendChild(style);

    const checkAndPreload = async () => {
      try {
        const localFingerPaint = new FontFace('Finger Paint', `url('${staticFile('fonts/FingerPaint-Regular.woff2')}')`, {
          weight: '100 900',
          style: 'normal',
        });
        const localKuaiLe = new FontFace('ZCOOL KuaiLe', `url('${staticFile('fonts/ZCOOLKuaiLe-Regular.ttf')}')`, {
          weight: '400 900',
          style: 'normal',
        });
        const [loadedFp, loadedKl] = await Promise.all([localFingerPaint.load(), localKuaiLe.load()]);
        document.fonts.add(loadedFp);
        document.fonts.add(loadedKl);

        await document.fonts.ready;
        await Promise.all([
          document.fonts.load('140px "Finger Paint"', 'CHINESE IS WILD 🔥 JEALOUS EATING VINEGAR BUT WHY EXCUSE ME HITTING MONKEYS'),
          document.fonts.load('900 140px "Finger Paint"', 'CHINESE IS WILD 🔥 JEALOUS EATING VINEGAR BUT WHY EXCUSE ME HITTING MONKEYS'),
          document.fonts.load('900 250px "Noto Sans SC"', '加油打扰吃醋东西喜欢开始介绍忘记爱情朋友'),
          document.fonts.load('34px "ZCOOL KuaiLe"', '你又在摸鱼哇连水都没有傻瓜不是偷懒休息'),
          document.fonts.load('800 42px "Inter"', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'),
          document.fonts.load('700 28px "Roboto"', 'abcdefghijklmnopqrstuvwxyz0123456789'),
        ]);
        await document.fonts.ready;
      } catch (err) {
        console.warn('Font preload warning:', err);
      } finally {
        continueRender(handle);
      }
    };

    checkAndPreload();

    const timeout = setTimeout(() => {
      continueRender(handle);
    }, 4000);

    return () => {
      clearTimeout(timeout);
    };
  }, [handle]);

  return <>{children}</>;
};

export const Root: React.FC = () => {
  const inputProps = getInputProps() as Partial<EtymologyConfig>;
  const activeEtymologyConfig: EtymologyConfig = {
    ...defaultXiuConfig,
    ...inputProps,
  } as EtymologyConfig;

  const totalEtymologyFrames =
    (activeEtymologyConfig.lessonDurationInFrames || 900) +
    (activeEtymologyConfig.outroDurationInFrames || 400);

      const pengyouTotalFrames = pengyouConfig.lessonDurationInFrames + pengyouConfig.outroDurationInFrames;
      const bangzhuTotalFrames = bangzhuConfig.lessonDurationInFrames + bangzhuConfig.outroDurationInFrames;
      const aiqingTotalFrames = aiqingConfig.lessonDurationInFrames + aiqingConfig.outroDurationInFrames;
      const wangjiTotalFrames = wangjiConfig.lessonDurationInFrames + wangjiConfig.outroDurationInFrames;
      const jieshaoTotalFrames = jieshaoConfig.lessonDurationInFrames + (jieshaoConfig.outroDurationInFrames || 0);
      const kaishiTotalFrames = kaishiConfig.lessonDurationInFrames + (kaishiConfig.outroDurationInFrames || 0);
      const xihuanTotalFrames = xihuanConfig.lessonDurationInFrames + (xihuanConfig.outroDurationInFrames || 0);
      const dongxiTotalFrames = dongxiConfig.lessonDurationInFrames + (dongxiConfig.outroDurationInFrames || 0);
      const chicuTotalFrames = chicuConfig.lessonDurationInFrames + (chicuConfig.outroDurationInFrames || 0);
      const daraoTotalFrames = daraoConfig.lessonDurationInFrames + (daraoConfig.outroDurationInFrames || 0);
  const mashangTotalFrames = mashangConfig.lessonDurationInFrames;
  const jiayouTotalFrames = jiayouConfig.lessonDurationInFrames;

  return (
    <>
      {/* Slovak Infographic #01: Income Inequality (Swiss Style) */}
      <Composition
        id="SlovakiaIncomeInequality"
        component={() => (
          <FontLoader>
            <SlovakiaInequalityVideo />
          </FontLoader>
        )}
        durationInFrames={SWISS_TOTAL_FRAMES}
        fps={SWISS_FPS}
        width={1080}
        height={1920}
      />

      {/* Etymology Video #15: 加油 (jiāyóu) Master Composition */}
      <Composition
        id="EtymologyJiayou"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(jiayouConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={jiayouTotalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video #14: 矛盾 (máodùn) Master Composition */}
      <Composition
        id="MaodunMaster"
        component={() => (
          <FontLoader>
            <MaodunMasterComposition />
          </FontLoader>
        )}
        durationInFrames={MAODUN_TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #13: 马上) */}
      <Composition
        id="EtymologyMashang"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(mashangConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={mashangTotalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #12: 打扰) */}
      <Composition
        id="EtymologyDarao"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(daraoConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={daraoTotalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #11: 吃醋) */}
      <Composition
        id="EtymologyChicu"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(chicuConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={chicuTotalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #11: 东西) */}
      <Composition
        id="EtymologyDongxi"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(dongxiConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={dongxiTotalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #10: 喜欢) */}
      <Composition
        id="EtymologyXihuan"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(xihuanConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={xihuanTotalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #9: 开始) */}
      <Composition
        id="EtymologyKaishi"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(kaishiConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={kaishiTotalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #8: 介绍) */}
      <Composition
        id="EtymologyJieshao"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(jieshaoConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={jieshaoTotalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #7: 忘记) */}
      <Composition
        id="EtymologyWangji"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(wangjiConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={wangjiTotalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #6: 爱情) */}
      <Composition
        id="EtymologyAiqing"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(aiqingConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={aiqingTotalFrames} // ~43s @ 60fps
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #5: 朋友) */}
      <Composition
        id="EtymologyPengyou"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(pengyouConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={pengyouTotalFrames} // ~54s @ 60fps
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Standalone Reusable Kanshu Outro Preview */}
      <Composition
        id="KanshuAppOutroPreview"
        component={() => (
          <FontLoader>
            <KanshuAppOutro showAudio={true} audioSrc="kanshu_outro_elevenlabs.mp3" />
          </FontLoader>
        )}
        durationInFrames={425} // ~7.08 seconds @ 60fps (matches ElevenLabs voice tnSpp4vdxKPjI9w0GnoV)
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Moyu Episode Anime Dialogue Composition */}
      <Composition
        id="MoyuEpisode"
        component={() => (
          <FontLoader>
            <MoyuEpisodeComposition />
          </FontLoader>
        )}
        durationInFrames={MOYU_TOTAL_FRAMES}
        fps={24}
        width={720}
        height={1280}
      />

      {/* Chicu Episode Anime Dialogue Composition */}
      <Composition
        id="ChicuEpisode"
        component={() => (
          <FontLoader>
            <ChicuEpisodeComposition />
          </FontLoader>
        )}
        durationInFrames={CHICU_TOTAL_FRAMES}
        fps={24}
        width={720}
        height={1280}
      />

      {/* Green Hat Episode Anime Dialogue Composition */}
      <Composition
        id="GreenHatEpisode"
        component={() => (
          <FontLoader>
            <GreenHatComposition />
          </FontLoader>
        )}
        durationInFrames={GREEN_HAT_TOTAL_FRAMES}
        fps={24}
        width={720}
        height={1280}
      />

      {/* Hot Water Episode Cut 1 Anime (2D Stepped Cel Demo) */}
      <Composition
        id="HotWaterCut1Anime"
        component={() => (
          <FontLoader>
            <HotWaterAnimeCut1 />
          </FontLoader>
        )}
        durationInFrames={HOT_WATER_CUT1_FRAMES}
        fps={24}
        width={720}
        height={1280}
      />

      {/* Hot Water Episode Cut 1 Anime (Smash Cut Shot 1A -> Shot 1B) */}
      <Composition
        id="HotWaterCut1SmashCut"
        component={() => (
          <FontLoader>
            <HotWaterAnimeSmashCut />
          </FontLoader>
        )}
        durationInFrames={SMASH_CUT_TOTAL_FRAMES}
        fps={24}
        width={720}
        height={1280}
      />

      {/* Hot Water Episode Anime Dialogue Full Episode */}
      <Composition
        id="HotWaterEpisode"
        component={() => (
          <FontLoader>
            <HotWaterEpisodeComposition />
          </FontLoader>
        )}
        durationInFrames={HOT_WATER_TOTAL_FRAMES}
        fps={24}
        width={720}
        height={1280}
      />

      {/* 100 Days Reading Chinese Meme Composition */}
      <Composition
        id="Meme100Days"
        component={() => (
          <FontLoader>
            <Meme100DaysComposition />
          </FontLoader>
        )}
        durationInFrames={MEME_TOTAL_FRAMES}
        fps={24}
        width={720}
        height={1280}
      />

      {/* Cinematic Masterwork Etymology Composition (Video #4: 帮助 bāngzhù) */}
      <Composition
        id="DecodeChallengeMaster"
        component={DecodeChallengeComposition}
        durationInFrames={2479}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      <Composition
        id="HarryPotterKanshuWalkthrough"
        component={BookWalkthroughComposition}
        durationInFrames={1675}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      <Composition
        id="BangzhuCinematicMaster"
        component={() => (
          <FontLoader>
            <BangzhuMasterCinematicComposition />
          </FontLoader>
        )}
        durationInFrames={BANGZHU_MASTER_FRAMES} // 3241 frames (54.02s @ 60fps)
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #4: 帮助) */}
      <Composition
        id="EtymologyBangzhu"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...(bangzhuConfig as EtymologyConfig)} />
          </FontLoader>
        )}
        durationInFrames={bangzhuTotalFrames} // 1325 frames (~22s @ 60fps)
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Etymology Video Template Composition (Video #3: 休) */}
      <Composition
        id="EtymologyVideo"
        component={() => (
          <FontLoader>
            <EtymologyTemplate {...activeEtymologyConfig} />
          </FontLoader>
        )}
        durationInFrames={totalEtymologyFrames} // ~21.6s @ 60fps
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* Tone Video Composition (Video #2) */}
      <Composition
        id="OneSoundFourWords"
        component={() => (
          <FontLoader>
            <ToneVideo />
          </FontLoader>
        )}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
