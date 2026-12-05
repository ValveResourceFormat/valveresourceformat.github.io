import type { GitHubContent } from '../../build/github-content.ts';
import type { PageRoute } from '../../build/pages.ts';
import { SITE_URL } from '../../build/site.ts';
import { BackgroundPattern } from '../components/BackgroundPattern.tsx';
import { Chevron } from '../components/Chevron.tsx';
import { Document } from '../components/Document.tsx';
import { DownloadIcon } from '../components/DownloadIcon.tsx';
import { GameIcons } from '../components/GameIcons.tsx';
import { HeroTitle } from '../components/HeroTitle.tsx';
import {
	type FeatureTileData,
	FeatureTiles,
} from '../components/home/Features.tsx';
import { HighlightMedia } from '../components/home/HighlightMedia.tsx';
import { HomeMeta } from '../components/HomeMeta.tsx';
import { InfoIcon } from '../components/InfoIcon.tsx';
import { ReleaseNotice } from '../components/ReleaseNotice.tsx';
import { SiteHeader } from '../components/SiteHeader.tsx';
import { Sprite } from '../components/Sprite.tsx';

const TITLE = 'Source 2 Viewer — просмотрщик и декомпилятор Source 2';
const DESCRIPTION =
	'Просматривайте VPK-архивы, открывайте, извлекайте и декомпилируйте ресурсы Source 2. Поддерживаются CS2, Dota 2, Deadlock, Half-Life: Alyx и другие игры.';
const IMAGE_ALT =
	'Логотип Source 2 Viewer на фоне карты Counter-Strike 2, переходящей в каркасный рендер';

const HEADER_LABELS = {
	sites: 'Сайты',
	releases: 'Релизы',
	docs: 'Документация',
	repository: 'Репозиторий GitHub',
	download: 'Скачать',
	theme: 'Переключить тёмную тему',
};

interface HomeRuProps {
	/** Tag of the latest release. */
	version: string;
	downloadUrl: string;
}

const FEATURE_TILES: FeatureTileData[] = [
	{
		id: 'maps',
		title: 'Карты и игровые объекты.',
		text: 'Ходите по картам с движением Counter-Strike, а двери, кнопки и триггеры работают как в игре.',
		alt: 'Поезд метро пересекает мост через канал на Overpass после срабатывания реле',
	},
	{
		id: 'models',
		title: 'Модели и анимация.',
		text: 'Просматривайте анимации покадрово и замедляйте их, показывайте скелеты, хитбоксы и физические формы.',
		alt: 'Героиня Mina из Deadlock бежит, камера облетает её',
	},
	{
		id: 'particles',
		title: 'Частицы.',
		text: 'Просматривайте спрайты, следы и тросы с освещением и столкновениями со сценой.',
		alt: 'Система частиц взрыва C4 на Dust II',
	},
	{
		id: 'vpk',
		title: 'Проводник и редактор VPK.',
		text: 'Просматривайте, ищите и редактируйте VPK-архивы любой игры на Source 1 или Source 2 и извлекайте файлы и папки.',
		alt: 'Иконки предметов Deadlock сеткой миниатюр внутри VPK',
	},
	{
		id: 'decompile',
		title: 'Декомпиляция.',
		text: 'Превращайте карты, модели и материалы обратно в исходные файлы для Hammer и ModelDoc.',
		alt: 'Солдат Альянса меняет группы тел рядом с декомпилированным файлом модели',
	},
	{
		id: 'blender',
		title: 'Экспорт в Blender.',
		text: 'Экспортируйте карты, модели и анимации в glTF для Blender, Unity и Unreal Engine.',
		alt: 'Агент Counter-Strike 2 бежит с ножом в Blender после экспорта в glTF',
	},
	{
		id: 'debug',
		title: 'Отладочные режимы карт.',
		text: 'Переключайте режимы рендеринга, показывайте коллизии, служебные браши и навигационную сетку.',
		alt: 'Dust II в разных отладочных режимах рендеринга',
	},
	{
		id: 'graphs',
		title: 'Графы.',
		text: 'Смотрите графы анимаций, графы Pulse и связи ввода-вывода сущностей карты.',
		alt: 'Граф анимации персонажа Deadlock из соединённых узлов',
	},
	{
		id: 'textures',
		title: 'Текстуры и материалы.',
		text: 'Смотрите текстуры по каналам, граням кубической карты и мип-уровням и меняйте параметры материалов на лету.',
		alt: 'Раскраска Hyper Beast из Counter-Strike 2 по цветовым каналам',
	},
	{
		id: 'shaders',
		title: 'Пакеты шейдеров.',
		text: 'Просматривайте скомпилированные шейдеры по программам и комбо и декомпилируйте их в HLSL или GLSL.',
		alt: 'Прокрутка декомпилированного шейдера героя Dota 2',
	},
];

export default function HomeRu({ version, downloadUrl }: HomeRuProps) {
	return (
		<Document
			lang="ru"
			title={TITLE}
			path="ru.html"
			scripts={['/static/main.ts']}
			head={
				<HomeMeta
					title={TITLE}
					description={DESCRIPTION}
					url={`${SITE_URL}ru.html`}
					imageAlt={IMAGE_ALT}
					locale="ru_RU"
				/>
			}
		>
			<Sprite />
			<SiteHeader version={version} labels={HEADER_LABELS} />
			<BackgroundPattern />
			<main className="hero">
				<div className="hero-left">
					<ReleaseNotice
						version={version}
						title={`Вышла v${version}`}
						more="Что нового"
					/>
					<HeroTitle />
					<h2>
						Просматривайте VPK-архивы, <strong>открывайте</strong>,{' '}
						<strong>экспортируйте</strong> и <strong>декомпилируйте</strong>{' '}
						ресурсы Source 2: карты, модели, материалы, текстуры и звуки.
					</h2>
					<h3>
						Полностью бесплатная и открытая программа, созданная методом
						обратной разработки.
					</h3>
					<div className="download">
						<div className="download-row download-warning">
							⚠️ Приложение пока доступно только на английском языке
						</div>
						<a
							href={downloadUrl}
							className="download-row download-main"
							id="js-download"
						>
							<b>Скачать v{version}</b>
							<span className="download-icon">
								<DownloadIcon size={24} />
							</span>
						</a>
						<a className="download-row" href="/">
							<b>Английская версия</b>
							<span className="download-icon">
								<Chevron right />
							</span>
						</a>
					</div>
					<div className="supported">
						<span>Поддерживает все игры на Source 2</span>
						<GameIcons />
					</div>
				</div>
				<div className="hero-right">
					<HighlightMedia
						id="hero"
						alt="Source 2 Viewer переключает режимы рендеринга и показывает служебные браши на Inferno"
						width={1600}
						className="hero-screenshot"
						priority
					/>
					<div className="hero-screenshot-author">
						<InfoIcon />{' '}
						<a href="https://steamcommunity.com/workshop/filedetails/?id=3124567099">
							Inferno Night
						</a>{' '}
						автор Angel, создано с помощью декомпиляции S2V
					</div>
				</div>
				<a
					className="hero-scroll"
					href="#features"
					aria-label="Прокрутить вниз"
				>
					<Chevron />
				</a>
			</main>
			<div className="container feature-outline" id="features">
				<h2>Возможности</h2>
				<FeatureTiles tiles={FEATURE_TILES} />
				<details className="feature-list">
					<summary>
						Полный список возможностей
						<Chevron />
					</summary>
					<div className="feature-grid">
						<div className="feature-card">
							<h3>3D-рендерер</h3>
							<ul>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Model.html">
										Карты, модели и частицы
									</a>{' '}
									из игр на Source 2
								</li>
								<li>Динамические тени, лайтмапы и bloom</li>
								<li>Скриншот 3D-вида в буфер обмена</li>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.Renderer.html">
										Рендеринг на OpenGL
									</a>{' '}
									с отладочными режимами
								</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Просмотр карт</h3>
							<ul>
								<li>
									Клик по любой{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.EntityLump.html">
										сущности
									</a>{' '}
									показывает её свойства
								</li>
								<li>Перемещение по картам как в Counter-Strike</li>
								<li>Оружие от первого лица из CS2 в режиме ходьбы</li>
								<li>Двери, кнопки и триггеры работают как в игре</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Модели и анимации</h3>
							<ul>
								<li>
									Воспроизведение{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ModelAnimation.html">
										анимаций
									</a>{' '}
									с перемоткой и замедлением
								</li>
								<li>Отображение скелета, хитбоксов и физических форм</li>
								<li>Переключение LOD, групп мешей и скинов материалов</li>
								<li>Лицевая анимация и морф-таргеты</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Просмотрщик и распаковщик VPK</h3>
							<ul>
								<li>Открытие VPK-файлов из любых игр на Source 1 и Source 2</li>
								<li>Просмотр файлов в виде сетки миниатюр</li>
								<li>Поиск по имени, regex или содержимому файлов</li>
								<li>
									Экспорт файлов, сборка VPK и восстановление удалённых файлов
								</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Декомпилятор Source 2</h3>
							<ul>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MapExtract.html">
										Карты
									</a>{' '}
									(vmap_c → vmap) для Hammer
								</li>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ModelExtract.html">
										Модели
									</a>{' '}
									(vmdl_c → vmdl) для ModelDoc
								</li>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MaterialExtract.html">
										Материалы
									</a>{' '}
									(vmat_c → vmat) с исходными текстурами
								</li>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.AnimationGraphExtract.html">
										Графы анимаций
									</a>
									, частицы, звуки и Panorama
								</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Экспорт в glTF</h3>
							<ul>
								<li>
									Карты, модели,{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.PhysAggregateData.html">
										физика
									</a>{' '}
									и анимации в{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.GltfModelExporter.html">
										glTF 2.0
									</a>
								</li>
								<li>Скиннинг, морф-таргеты и скины материалов</li>
								<li>Открывается в Blender, Unity и Unreal Engine</li>
								<li>Пакетный экспорт целых папок</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Просмотрщик текстур</h3>
							<ul>
								<li>
									Просмотр{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Texture.html">
										текстур
									</a>
									, изображений и SVG по каналам
								</li>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.TextureExtract.html">
										Сохранение текстур
									</a>{' '}
									в PNG, JPG или EXR
								</li>
								<li>Mip-уровни, грани кубмапов и слои глубины</li>
								<li>Воспроизведение анимированных спрайт-листов</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Частицы и материалы</h3>
							<ul>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ParticleSystem.html">
										Системы частиц
									</a>{' '}
									со спрайтами, шлейфами и тросами
								</li>
								<li>Освещение частиц и столкновения со сценой</li>
								<li>
									Редактирование{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Material.html">
										материалов
									</a>{' '}
									на лету
								</li>
								<li>Предпросмотр материалов на разных мешах</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Шейдеры</h3>
							<ul>
								<li>
									Просмотр{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.CompiledShader.html">
										шейдерных файлов
									</a>{' '}
									(vcs) и их комбинаций
								</li>
								<li>Параметры и состояние рендеринга</li>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ShaderExtract.html">
										Восстановление исходного кода VFX
									</a>{' '}
									для целых коллекций
								</li>
								<li>Декомпиляция Vulkan SPIR-V в HLSL или GLSL</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Просмотр графов</h3>
							<ul>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.AnimGraph.html">
										Графы анимаций
									</a>{' '}
									с раскрываемыми машинами состояний
								</li>
								<li>Графы Pulse, восстановленные из байткода</li>
								<li>
									Граф входов и выходов сущностей карты, связанный с 3D-видом
								</li>
								<li>Поиск, автораскладка и экспорт в изображения</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Аудио</h3>
							<ul>
								<li>Аудиоплеер с осциллограммой, перемоткой и зацикливанием</li>
								<li>
									Воспроизведение{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Sound.html">
										звуков Source 2
									</a>
									, WAV и MP3
								</li>
								<li>Звуковые события в просмотре карт и моделей</li>
								<li>Объёмный звук с саундскейпами на картах</li>
							</ul>
						</div>
						<div className="feature-card">
							<h3>Файлы ресурсов Source 2</h3>
							<ul>
								<li>
									Открытие vtex_c, vmdl_c и всех{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.Resource.html">
										типов файлов Source 2
									</a>
								</li>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.BinaryKV3.html">
										KeyValues3
									</a>
									, KeyValues1 и DMX в виде читаемого текста
								</li>
								<li>
									<a href="/ValveResourceFormat/api/ValveResourceFormat.NavMesh.NavMeshFile.html">
										Навигационные сетки
									</a>
									,{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.WorldNode.html">
										узлы мира
									</a>{' '}
									и{' '}
									<a href="/ValveResourceFormat/api/ValveResourceFormat.ClosedCaptions.html">
										субтитры
									</a>
								</li>
								<li>Обозреватель установленных игр Steam</li>
							</ul>
						</div>
					</div>
				</details>
			</div>
			<footer className="footer">
				<div className="container">
					Этот проект не связан с Valve Corporation. Source является товарным
					знаком и/или зарегистрированным товарным знаком Valve Corporation.
				</div>
			</footer>
		</Document>
	);
}

export function routes(data: GitHubContent): PageRoute<HomeRuProps>[] {
	return [
		{
			path: 'ru.html',
			props: { version: data.version, downloadUrl: data.downloadUrl },
		},
	];
}
