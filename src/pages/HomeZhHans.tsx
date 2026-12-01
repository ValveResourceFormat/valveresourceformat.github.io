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

const TITLE = 'Source 2 Viewer — Source 2 查看器与反编译器';
const DESCRIPTION =
	'浏览 VPK 档案，查看、提取和反编译 Source 2 资源。支持 CS2、Dota 2、Deadlock、Half-Life: Alyx 等游戏。';
const IMAGE_ALT =
	'Source 2 Viewer 标志，背景为渐变为线框渲染的 Counter-Strike 2 地图';

const HEADER_LABELS = {
	sites: '站点',
	releases: '发行版',
	docs: '文档',
	repository: 'GitHub 仓库',
	download: '下载',
	theme: '切换深色主题',
};

interface HomeZhHansProps {
	/** Tag of the latest release. */
	version: string;
	downloadUrl: string;
}

export default function HomeZhHans({ version, downloadUrl }: HomeZhHansProps) {
	return (
		<Document
			lang="zh-Hans"
			title={TITLE}
			path="zh-hans.html"
			scripts={['/static/main.ts']}
			head={
				<HomeMeta
					title={TITLE}
					description={DESCRIPTION}
					url={`${SITE_URL}zh-hans.html`}
					imageAlt={IMAGE_ALT}
					locale="zh_CN"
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
						浏览 VPK 档案，<strong>查看</strong>、<strong>导出</strong>和
						<strong>反编译</strong> Source 2
						资源：地图、模型、材质、纹理和音频。
					</h2>
					<h3>完全免费开源，基于逆向工程开发。</h3>
					<div className="download">
						<div className="download-warning">
							⚠️ 应用程序目前仅提供英文界面
						</div>
						<a href={downloadUrl} className="btn" id="js-download">
							<span className="download-text">下载 v{version}</span>
							<DownloadIcon />
						</a>
						<div className="download-footer">
							<a href="/">前往英文版</a>
						</div>
					</div>
					<a
						className="update-banner"
						id="js-update-banner"
						href={`/release/${version}/`}
						data-version={version}
						hidden
					>
						自您上次访问以来已发布新版本 v{version}
					</a>
					<div className="supported">
						<span>支持所有 Source 2 游戏</span>
						<GameIcons />
					</div>
				</div>
				<div className="hero-right">
					<img
						src="/static/screen_hero.webp"
						fetchPriority="high"
						alt="Source 2 Viewer 截图，展示 Inferno Night 地图的 3D 渲染效果，具有精细的光照和纹理"
						className="hero-screenshot"
					/>
					<div className="hero-screenshot-author">
						<InfoIcon />{' '}
						<a href="https://steamcommunity.com/workshop/filedetails/?id=3124567099">
							Inferno Night
						</a>{' '}
						作者 Angel，使用 S2V 反编译创建
					</div>
				</div>
			</main>
			<div className="container screenshots">
				<img
					src="/static/screen_map.png"
					alt="3D 渲染器截图，展示网格上的 Counter-Strike 2 玩家模型"
					loading="lazy"
				/>
				<img
					src="/static/screen_package.png"
					alt="VPK 包浏览器截图，展示文件树和列表视图"
					loading="lazy"
				/>
				<img
					src="/static/screen_texture.png"
					alt="动画图查看器截图，展示节点"
					loading="lazy"
				/>
				<img
					src="/static/screen_cli.png"
					alt="命令行界面截图，展示音频文件的 DATA 块"
					loading="lazy"
				/>
			</div>
			<div className="container feature-outline" id="features">
				<h2>功能特性</h2>
				<div className="feature-section">
					<div>
						<h3>3D 渲染器</h3>
						<ul>
							<li>
								查看来自 CS2、Dota 2、Deadlock 及其他 Source 2 游戏的{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Model.html">
									地图、模型、物理、粒子和材质
								</a>
							</li>
							<li>
								通过逆向工程还原的游戏着色器，支持动态阴影、光照贴图、光照探针和立方体贴图
							</li>
							<li>
								GPU 驱动的{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.Renderer.html">
									OpenGL 渲染
								</a>
								，支持视锥剔除、遮挡剔除和 meshlet 剔除
							</li>
							<li>分块光源剔除，可处理包含数百个光源的地图</li>
							<li>泛光、景深、自动曝光和色彩校正</li>
							<li>地图中的植被、贴花和 3D 天空盒</li>
							<li>调试渲染模式、过度绘制视图和性能叠加层</li>
						</ul>
					</div>
					<div>
						<h3>地图查看器</h3>
						<ul>
							<li>
								点击任意{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.EntityLump.html">
									实体
								</a>{' '}
								即可查看其属性、输入和输出
							</li>
							<li>
								以 Counter-Strike 的移动方式在地图中漫游：碰撞、梯子、连跳和冲浪
							</li>
							<li>行走模式下显示 CS2 第一人称武器模型和准星</li>
							<li>门、按钮、触发器和逻辑实体像在游戏中一样运作</li>
							<li>3D 空间音效，支持环境音景和声音事件</li>
							<li>切换世界图层和物理组，跳转到地图摄像机</li>
							<li>导航网格、可见性簇和 CS2 炸弹伤害范围显示</li>
							<li>WASD 自由摄像机，支持环绕模式和自定义视场角 (FOV)</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>模型与动画</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ModelAnimation.html">
									动画
								</a>{' '}
								播放，支持拖动进度、慢放、根运动和叠加层
							</li>
							<li>显示骨骼、挂点、命中框和物理形状</li>
							<li>切换 LOD、网格组和材质皮肤</li>
							<li>面部表情、变形目标、骨骼约束和 IK</li>
							<li>AnimGraph 2 动画片段和骨骼 (vnmclip、vnmskel)</li>
						</ul>
					</div>
					<div>
						<h3>粒子与材质</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ParticleSystem.html">
									粒子系统
								</a>
								，支持精灵、拖尾、绳索、模型、贴花和子系统
							</li>
							<li>粒子光照、场景碰撞和细节等级选择</li>
							<li>算子列表，标出不支持的算子</li>
							<li>粒子快照 (vsnap)</li>
							<li>
								实时编辑{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Material.html">
									材质
								</a>
								，参数范围由着色器定义
							</li>
							<li>在不同网格上预览材质，并跳转到其着色器</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>VPK 查看器与提取器</h3>
						<ul>
							<li>
								打开任意 Source 1 或 Source 2 游戏的 VPK 文件，包括嵌套在 VPK
								中的 VPK
							</li>
							<li>文件夹树配合详细列表或渲染缩略图网格</li>
							<li>
								按名称、路径、正则表达式、文件内容、十六进制字节或资源信息搜索
							</li>
							<li>前进和后退导航、路径栏和快速预览</li>
							<li>按原样或反编译后导出文件，可为每种文件类型选择输出格式</li>
							<li>后台提取，显示进度和剩余时间，可随时取消</li>
							<li>恢复 VPK 档案中残留的已删除文件</li>
							<li>从文件夹和文件构建新的 VPK，并校验签名和校验和</li>
							<li>复制 vpk: 链接，可直接在 Source 2 Viewer 中打开文件</li>
						</ul>
					</div>
					<div>
						<h3>纹理查看器</h3>
						<ul>
							<li>
								查看{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Texture.html">
									纹理
								</a>
								、图像和 SVG，可单独查看每个颜色通道或并排显示所有通道
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.TextureExtract.html">
									保存纹理
								</a>{' '}
								为 PNG、JPG，HDR 纹理可保存为 EXR，SVG 可按任意比例导出
							</li>
							<li>mip 级别、深度切片、立方体贴图各面和等距柱状投影</li>
							<li>播放动画精灵表，支持逐帧拖动</li>
							<li>法线贴图、YCoCg 和色彩空间转换开关</li>
							<li>GPU 解码，并提供软件解码备选</li>
							<li>色彩校正查找表 (vpost)</li>
							<li>UV 平铺预览、缩放和平移</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>Source 2 反编译器</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MapExtract.html">
									地图
								</a>{' '}
								(vmap_c → vmap) 用于
								Hammer，包含实体、可编辑网格、道具、覆盖层和绳索
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ModelExtract.html">
									模型
								</a>{' '}
								(vmdl_c → vmdl) 用于
								ModelDoc，包含动画、物理、命中框、变形和布料
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MaterialExtract.html">
									材质
								</a>{' '}
								(vmat_c → vmat)，纹理还原为原始输入贴图
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.AnimationGraphExtract.html">
									动画图
								</a>
								、动画片段和骨骼
							</li>
							<li>粒子、后期处理、Panorama、编排场景和字幕</li>
							<li>声音，并重建口型同步音素</li>
							<li>生成可用于 Source 2 Workshop Tools 的可编辑资源</li>
						</ul>
					</div>
					<div>
						<h3>glTF 导出</h3>
						<ul>
							<li>
								将地图、模型、{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.PhysAggregateData.html">
									物理
								</a>
								、动画和导航网格导出为{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.GltfModelExporter.html">
									glTF 2.0
								</a>
							</li>
							<li>蒙皮网格、变形目标和材质皮肤</li>
							<li>根运动、叠加动画和变形权重动画</li>
							<li>将 Source 2 材质转换为 glTF PBR，并保留原始参数</li>
							<li>可在 Blender、Unity 和 Unreal Engine 中打开</li>
							<li>批量导出整个文件夹，纹理导出为独立图像</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>节点图查看器</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.AnimGraph.html">
									动画图
								</a>{' '}
								(vanmgrph、vnmgraph)，状态机可展开
							</li>
							<li>从编译后的字节码重建 Pulse 图 (vpulse)</li>
							<li>地图实体输入/输出关系图，与 3D 视图联动</li>
							<li>模型的动画图和地图的 Pulse 脚本以标签页显示</li>
							<li>搜索、筛选、自动布局，并可将图导出为图像</li>
						</ul>
					</div>
					<div>
						<h3>音频</h3>
						<ul>
							<li>内置音频播放器，带波形显示、拖动定位和循环播放</li>
							<li>
								播放 WAV、MP3 和{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Sound.html">
									Source 2 声音
								</a>{' '}
								(PCM、ADPCM、MP3、AAC)
							</li>
							<li>在地图、模型和粒子查看器中播放声音事件</li>
							<li>音量控制和按标签页静音</li>
							<li>键盘控制，预览模式下自动播放</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>着色器</h3>
						<ul>
							<li>
								以静态和动态组合树的形式浏览{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.CompiledShader.html">
									Source 2 着色器文件
								</a>{' '}
								(vcs)
							</li>
							<li>查看参数、组合、约束和渲染状态</li>
							<li>
								为整个着色器集合{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ShaderExtract.html">
									重建 VFX 源代码
								</a>
							</li>
							<li>将 Vulkan SPIR-V 反编译为可读的 HLSL 或 GLSL</li>
							<li>打开 SPIR-V 文件并导出着色器字节码</li>
							<li>支持 58 至 72 版本的编译着色器</li>
						</ul>
					</div>
					<div>
						<h3>Source 2 资源文件</h3>
						<ul>
							<li>
								打开 vtex_c、vmdl_c、vmat_c、vpcf_c 及所有{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.Resource.html">
									Source 2 文件类型
								</a>
							</li>
							<li>每个资源块在独立标签页中查看</li>
							<li>浏览外部引用，双击即可打开</li>
							<li>将二进制数据解码为易读的 KeyValues3 文本</li>
						</ul>
					</div>
				</div>
				<div className="feature-section">
					<div>
						<h3>用户界面</h3>
						<ul>
							<li>标签页支持中键关闭、批量关闭和重新加载</li>
							<li>深色和浅色主题，或跟随系统设置</li>
							<li>
								资源浏览器列出已安装 Steam 游戏中的
								VPK、地图、着色器和创意工坊物品
							</li>
							<li>最近文件和书签</li>
							<li>将任意文件拖放到窗口中打开</li>
							<li>快捷键，并显示当前查看器的按键提示</li>
							<li>注册为 .vpk 文件和 vpk: 链接的默认打开程序</li>
							<li>内置更新程序，提供稳定版和开发版通道</li>
						</ul>
					</div>
					<div>
						<h3>其他文件格式</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.NavMesh.NavMeshFile.html">
									导航网格
								</a>{' '}
								(.nav) 3D 显示、网格导航 (.gnv) 和 ToolsAssetInfo (.bin) 文件
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.WorldNode.html">
									世界节点
								</a>{' '}
								(vwnod_c) 和可见性数据 (vvis)
							</li>
							<li>
								二进制和文本格式的{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.BinaryKV3.html">
									KeyValues3
								</a>
								、二进制 KeyValues1 和 DMX 文件
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ClosedCaptions.html">
									字幕
								</a>
								、编排场景和面部动画 (.vfe) 文件
							</li>
							<li>PNG、JPG、GIF 和 SVG 图像</li>
							<li>十六进制查看器和支持语法高亮的文本查看器</li>
						</ul>
					</div>
				</div>
			</div>
			<footer className="footer">
				<div className="container">
					本项目与 Valve Corporation 无关。Source 是 Valve Corporation
					的商标和/或注册商标。
				</div>
			</footer>
		</Document>
	);
}

export function routes(data: GitHubContent): PageRoute<HomeZhHansProps>[] {
	return [
		{
			path: 'zh-hans.html',
			props: { version: data.version, downloadUrl: data.downloadUrl },
		},
	];
}
