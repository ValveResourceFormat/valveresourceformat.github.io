import type { GitHubContent } from '../../build/github-content.ts';
import type { PageRoute } from '../../build/pages.ts';
import { SITE_URL } from '../../build/site.ts';
import { BackgroundPattern } from '../components/BackgroundPattern.tsx';
import { Document } from '../components/Document.tsx';
import { DownloadIcon } from '../components/DownloadIcon.tsx';
import { GameIcons } from '../components/GameIcons.tsx';
import { HeroTitle } from '../components/HeroTitle.tsx';
import { HomeMeta } from '../components/HomeMeta.tsx';
import { InfoIcon } from '../components/InfoIcon.tsx';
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
						<div className="download-warning">
							⚠️ Приложение пока доступно только на английском языке
						</div>
						<a href={downloadUrl} className="btn" id="js-download">
							<span className="download-text">Скачать v{version}</span>
							<DownloadIcon />
						</a>
						<div className="download-footer">
							<a href="/">Перейти на английскую версию</a>
						</div>
					</div>
					<a
						className="update-banner"
						id="js-update-banner"
						href={`/release/${version}/`}
						data-version={version}
						hidden
					>
						С вашего последнего визита вышла версия {version}
					</a>
					<div className="supported">
						<span>Поддерживает все игры на Source 2</span>
						<GameIcons />
					</div>
				</div>
				<div className="hero-right">
					<img
						src="/static/screen_hero.webp"
						fetchPriority="high"
						alt="Скриншот Source 2 Viewer с 3D-рендером карты Inferno Night с детализированным освещением и текстурами"
						className="hero-screenshot"
					/>
					<div className="hero-screenshot-author">
						<InfoIcon />{' '}
						<a href="https://steamcommunity.com/workshop/filedetails/?id=3124567099">
							Inferno Night
						</a>{' '}
						автор Angel, создано с помощью декомпиляции S2V
					</div>
				</div>
			</main>
			<div className="container screenshots">
				<img
					src="/static/screen_map.png"
					alt="Скриншот 3D-рендера с моделью игрока Counter-Strike 2 на сетке"
					loading="lazy"
				/>
				<img
					src="/static/screen_package.png"
					alt="Скриншот проводника VPK-пакета с деревом файлов и списком"
					loading="lazy"
				/>
				<img
					src="/static/screen_texture.png"
					alt="Скриншот просмотрщика графа анимаций с узлами"
					loading="lazy"
				/>
				<img
					src="/static/screen_cli.png"
					alt="Скриншот интерфейса командной строки с блоком DATA для аудиофайла"
					loading="lazy"
				/>
			</div>
			<div className="container feature-outline" id="features">
				<h2>Возможности</h2>
				<div className="feature-section">
					<div>
						<h3>3D-рендерер</h3>
						<ul>
							<li>
								Просмотр{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Model.html">
									карт, моделей, физики, частиц и материалов
								</a>{' '}
								из CS2, Dota 2, Deadlock и других игр на Source 2
							</li>
							<li>
								Восстановленные шейдеры игр с динамическими тенями, лайтмапами,
								световыми пробами и кубмапами
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.Renderer.html">
									Рендеринг на OpenGL
								</a>{' '}
								с отсечением по пирамиде видимости, окклюзии и мешлетам на GPU
							</li>
							<li>
								Тайловое отсечение источников света для карт с сотнями
								источников
							</li>
							<li>Bloom, глубина резкости, автоэкспозиция и цветокоррекция</li>
							<li>Мелкая растительность, декали и 3D-скайбоксы на картах</li>
							<li>
								Отладочные режимы рендеринга, просмотр overdraw и оверлей
								производительности
							</li>
						</ul>
					</div>
					<div>
						<h3>Просмотр карт</h3>
						<ul>
							<li>
								Клик по любой{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.EntityLump.html">
									сущности
								</a>{' '}
								показывает её свойства, входы и выходы
							</li>
							<li>
								Перемещение по картам как в Counter-Strike: коллизии, лестницы,
								банихоп и сёрф
							</li>
							<li>
								Модель оружия от первого лица из CS2 и прицел в режиме ходьбы
							</li>
							<li>
								Двери, кнопки, триггеры и логические сущности работают как в
								игре
							</li>
							<li>Объёмный звук с саундскейпами и звуковыми событиями</li>
							<li>
								Переключение слоёв мира и физических групп, переход к камерам
								карты
							</li>
							<li>
								Навигационные сетки, кластеры видимости и зоны урона бомбы в CS2
							</li>
							<li>
								Свободная камера на WASD с режимом орбиты и настраиваемым FOV
							</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>Модели и анимации</h3>
						<ul>
							<li>
								Воспроизведение{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ModelAnimation.html">
									анимаций
								</a>{' '}
								с перемоткой, замедлением, root motion и аддитивными слоями
							</li>
							<li>
								Отображение скелета, точек крепления, хитбоксов и физических
								форм
							</li>
							<li>Переключение LOD, групп мешей и скинов материалов</li>
							<li>Лицевая анимация, морф-таргеты, ограничения костей и IK</li>
							<li>Клипы и скелеты анимаций AnimGraph 2 (vnmclip, vnmskel)</li>
						</ul>
					</div>
					<div>
						<h3>Частицы и материалы</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ParticleSystem.html">
									Системы частиц
								</a>{' '}
								со спрайтами, шлейфами, тросами, моделями, декалями и дочерними
								системами
							</li>
							<li>
								Освещение частиц, столкновения со сценой и выбор уровня
								детализации
							</li>
							<li>Список операторов с пометкой неподдерживаемых</li>
							<li>Снапшоты частиц (vsnap)</li>
							<li>
								Редактирование{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Material.html">
									материалов
								</a>{' '}
								на лету с диапазонами параметров из шейдера
							</li>
							<li>
								Предпросмотр материалов на разных мешах и переход к их шейдеру
							</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>Просмотрщик и распаковщик VPK</h3>
						<ul>
							<li>
								Открытие VPK-файлов из любых игр на Source 1 и Source 2, включая
								VPK внутри VPK
							</li>
							<li>
								Дерево папок со списком файлов или сеткой отрендеренных миниатюр
							</li>
							<li>
								Поиск по имени, пути, regex, содержимому, hex-байтам или asset
								info
							</li>
							<li>
								Навигация назад и вперёд, адресная строка и быстрый предпросмотр
							</li>
							<li>
								Экспорт файлов как есть или с декомпиляцией, с выбором формата
								для каждого типа файлов
							</li>
							<li>
								Фоновая распаковка с прогрессом, оценкой времени и отменой
							</li>
							<li>Восстановление удалённых файлов, оставшихся в VPK-архивах</li>
							<li>
								Сборка новых VPK из папок и файлов, проверка подписей и
								контрольных сумм
							</li>
							<li>
								Копирование ссылок vpk:, открывающих файл прямо в Source 2
								Viewer
							</li>
						</ul>
					</div>
					<div>
						<h3>Просмотрщик текстур</h3>
						<ul>
							<li>
								Просмотр{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Texture.html">
									текстур
								</a>
								, изображений и SVG по отдельным каналам или всех каналов рядом
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.TextureExtract.html">
									Сохранение текстур
								</a>{' '}
								в PNG, JPG или EXR для HDR, экспорт SVG в любом масштабе
							</li>
							<li>
								Mip-уровни, слои глубины, грани кубмапов и эквидистантная
								проекция
							</li>
							<li>
								Воспроизведение анимированных спрайт-листов с покадровой
								перемоткой
							</li>
							<li>
								Переключатели преобразований: карты нормалей, YCoCg и цветовое
								пространство
							</li>
							<li>Декодирование на GPU с программным вариантом</li>
							<li>Таблицы цветокоррекции (vpost)</li>
							<li>
								Предпросмотр UV-тайлинга, масштабирование и панорамирование
							</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>Декомпилятор Source 2</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MapExtract.html">
									Карты
								</a>{' '}
								(vmap_c → vmap) для Hammer с сущностями, редактируемыми мешами,
								пропами, оверлеями и тросами
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ModelExtract.html">
									Модели
								</a>{' '}
								(vmdl_c → vmdl) для ModelDoc с анимациями, физикой, хитбоксами,
								морфами и тканью
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MaterialExtract.html">
									Материалы
								</a>{' '}
								(vmat_c → vmat) с распаковкой текстур в исходные карты
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.AnimationGraphExtract.html">
									Графы анимаций
								</a>
								, клипы и скелеты
							</li>
							<li>
								Частицы, постобработка, Panorama, хореографические сцены и
								субтитры
							</li>
							<li>Звуки с восстановленными фонемами для липсинка</li>
							<li>
								Получение редактируемых ассетов для Source 2 Workshop Tools
							</li>
						</ul>
					</div>
					<div>
						<h3>Экспорт в glTF</h3>
						<ul>
							<li>
								Экспорт карт, моделей,{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.PhysAggregateData.html">
									физики
								</a>
								, анимаций и навигационных сеток в{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.GltfModelExporter.html">
									glTF 2.0
								</a>
							</li>
							<li>Скиннинг, морф-таргеты и скины материалов</li>
							<li>Root motion, аддитивные анимации и анимации весов морфов</li>
							<li>
								Преобразование материалов Source 2 в PBR glTF с сохранением
								исходных параметров
							</li>
							<li>Открывается в Blender, Unity и Unreal Engine</li>
							<li>
								Пакетный экспорт целых папок с текстурами в виде отдельных
								изображений
							</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>Просмотр графов</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.AnimGraph.html">
									Графы анимаций
								</a>{' '}
								(vanmgrph, vnmgraph) с раскрываемыми машинами состояний
							</li>
							<li>
								Графы Pulse (vpulse), восстановленные из скомпилированного
								байткода
							</li>
							<li>
								Граф входов и выходов сущностей карты, связанный с 3D-видом
							</li>
							<li>
								Графы анимаций моделей и скрипты Pulse карт открываются во
								вкладках
							</li>
							<li>
								Поиск, фильтры, автоматическая раскладка и экспорт графов в
								изображения
							</li>
						</ul>
					</div>
					<div>
						<h3>Аудио</h3>
						<ul>
							<li>
								Встроенный аудиоплеер с осциллограммой, перемоткой и
								зацикливанием
							</li>
							<li>
								Воспроизведение WAV, MP3 и{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Sound.html">
									звуков Source 2
								</a>{' '}
								(PCM, ADPCM, MP3, AAC)
							</li>
							<li>Звуковые события в просмотре карт, моделей и частиц</li>
							<li>Регулировка громкости и отключение звука во вкладке</li>
							<li>
								Управление с клавиатуры и автовоспроизведение в режиме
								предпросмотра
							</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>Шейдеры</h3>
						<ul>
							<li>
								Просмотр{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.CompiledShader.html">
									шейдерных файлов Source 2
								</a>{' '}
								(vcs) в виде дерева статических и динамических комбинаций
							</li>
							<li>Параметры, комбинации, ограничения и состояние рендеринга</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ShaderExtract.html">
									Восстановление исходного кода VFX
								</a>{' '}
								для целых шейдерных коллекций
							</li>
							<li>Декомпиляция Vulkan SPIR-V в читаемый HLSL или GLSL</li>
							<li>Открытие SPIR-V-файлов и экспорт байткода шейдеров</li>
							<li>Скомпилированные шейдеры версий с 58 по 72</li>
						</ul>
					</div>
					<div>
						<h3>Файлы ресурсов Source 2</h3>
						<ul>
							<li>
								Открытие vtex_c, vmdl_c, vmat_c, vpcf_c и всех{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.Resource.html">
									типов файлов Source 2
								</a>
							</li>
							<li>Каждый блок ресурса в отдельной вкладке</li>
							<li>Дерево внешних ссылок с открытием по двойному клику</li>
							<li>Декодирование бинарных данных в читаемый текст KeyValues3</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>Пользовательский интерфейс</h3>
						<ul>
							<li>
								Вкладки с закрытием средней кнопкой мыши, массовым закрытием и
								перезагрузкой
							</li>
							<li>Тёмная и светлая темы или как в системе</li>
							<li>
								Обозреватель VPK, карт, шейдеров и предметов Мастерской из
								установленных игр Steam
							</li>
							<li>Недавние файлы и закладки</li>
							<li>Перетаскивание любых файлов в окно</li>
							<li>Горячие клавиши с подсказками для текущего просмотрщика</li>
							<li>
								Регистрация в качестве программы для файлов .vpk и ссылок vpk:
							</li>
							<li>Встроенное обновление со стабильным и dev-каналом</li>
						</ul>
					</div>
					<div>
						<h3>Дополнительные форматы файлов</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.NavMesh.NavMeshFile.html">
									Навигационные сетки
								</a>{' '}
								(.nav) в 3D, сеточная навигация (.gnv) и файлы ToolsAssetInfo
								(.bin)
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.WorldNode.html">
									Узлы мира
								</a>{' '}
								(vwnod_c) и данные видимости (vvis)
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.BinaryKV3.html">
									KeyValues3
								</a>{' '}
								в бинарном и текстовом виде, бинарные KeyValues1 и файлы DMX
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ClosedCaptions.html">
									Субтитры
								</a>
								, хореографические сцены и файлы лицевой анимации (.vfe)
							</li>
							<li>Изображения PNG, JPG, GIF и SVG</li>
							<li>
								Hex-просмотрщик и текстовый просмотрщик с подсветкой синтаксиса
							</li>
						</ul>
					</div>
				</div>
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
