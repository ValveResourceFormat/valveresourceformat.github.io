import type { GitHubContent } from '../../build/github-content.ts';
import type { PageRoute } from '../../build/pages.ts';
import { SITE_URL } from '../../build/site.ts';
import { BackgroundPattern } from '../components/BackgroundPattern.tsx';
import { Chevron } from '../components/Chevron.tsx';
import { Document } from '../components/Document.tsx';
import { DownloadIcon } from '../components/DownloadIcon.tsx';
import { GameIcons } from '../components/GameIcons.tsx';
import { HeroTitle } from '../components/HeroTitle.tsx';
import { HomeMeta } from '../components/HomeMeta.tsx';
import { InfoIcon } from '../components/InfoIcon.tsx';
import { ReleaseNotice } from '../components/ReleaseNotice.tsx';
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
					<ReleaseNotice
						version={version}
						title={`v${version} 已发布`}
						more="查看更新内容"
					/>
					<HeroTitle />
					<h2>
						浏览 VPK 档案，<strong>查看</strong>、<strong>导出</strong>和
						<strong>反编译</strong> Source 2
						资源：地图、模型、材质、纹理和音频。
					</h2>
					<h3>完全免费开源，基于逆向工程开发。</h3>
					<div className="download">
						<div className="download-row download-warning">
							⚠️ 应用程序目前仅提供英文界面
						</div>
						<a
							href={downloadUrl}
							className="download-row download-main"
							id="js-download"
						>
							<b>下载 v{version}</b>
							<span className="download-icon">
								<DownloadIcon size={24} />
							</span>
						</a>
						<a className="download-row" href="/">
							<b>前往英文版</b>
							<span className="download-icon">
								<Chevron right />
							</span>
						</a>
					</div>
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
				<a className="hero-scroll" href="#screenshots" aria-label="向下滚动">
					<Chevron />
				</a>
			</main>
			<div className="container screenshots" id="screenshots">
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
				<div className="feature-grid">
					<div className="feature-card">
						<h3>3D 渲染器</h3>
						<ul>
							<li>
								查看 Source 2 游戏的{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Model.html">
									地图、模型和粒子
								</a>
							</li>
							<li>动态阴影、光照贴图和泛光</li>
							<li>将 3D 视图复制为截图</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.Renderer.html">
									OpenGL 渲染
								</a>
								，带调试渲染模式
							</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>地图查看器</h3>
						<ul>
							<li>
								点击任意{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.EntityLump.html">
									实体
								</a>{' '}
								即可查看其属性
							</li>
							<li>以 Counter-Strike 的移动方式在地图中漫游</li>
							<li>行走模式下显示 CS2 第一人称武器</li>
							<li>门、按钮和触发器像在游戏中一样运作</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>模型与动画</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ModelAnimation.html">
									动画
								</a>{' '}
								播放，支持拖动进度和慢放
							</li>
							<li>显示骨骼、命中框和物理形状</li>
							<li>切换 LOD、网格组和材质皮肤</li>
							<li>面部表情和变形目标</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>VPK 查看器与提取器</h3>
						<ul>
							<li>打开任意 Source 1 或 Source 2 游戏的 VPK 文件</li>
							<li>以缩略图网格浏览文件</li>
							<li>按名称、正则表达式或文件内容搜索</li>
							<li>导出文件、构建 VPK，并恢复已删除的文件</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>Source 2 反编译器</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MapExtract.html">
									地图
								</a>{' '}
								(vmap_c → vmap)，用于 Hammer
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ModelExtract.html">
									模型
								</a>{' '}
								(vmdl_c → vmdl)，用于 ModelDoc
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MaterialExtract.html">
									材质
								</a>{' '}
								(vmat_c → vmat)，附带源纹理
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.AnimationGraphExtract.html">
									动画图
								</a>
								、粒子、声音和 Panorama
							</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>glTF 导出</h3>
						<ul>
							<li>
								将地图、模型、
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.PhysAggregateData.html">
									物理
								</a>
								和动画导出为{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.GltfModelExporter.html">
									glTF 2.0
								</a>
							</li>
							<li>蒙皮网格、变形目标和材质皮肤</li>
							<li>可在 Blender、Unity 和 Unreal Engine 中打开</li>
							<li>批量导出整个文件夹</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>纹理查看器</h3>
						<ul>
							<li>
								按颜色通道查看{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Texture.html">
									纹理
								</a>
								、图像和 SVG
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.TextureExtract.html">
									保存纹理
								</a>{' '}
								为 PNG、JPG 或 EXR
							</li>
							<li>mip 级别、立方体贴图各面和深度切片</li>
							<li>播放动画精灵表</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>粒子与材质</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ParticleSystem.html">
									粒子系统
								</a>
								，支持精灵、拖尾和绳索
							</li>
							<li>粒子光照和场景碰撞</li>
							<li>
								实时编辑{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Material.html">
									材质
								</a>
							</li>
							<li>在不同网格上预览材质</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>着色器</h3>
						<ul>
							<li>
								浏览{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.CompiledShader.html">
									着色器文件
								</a>{' '}
								(vcs) 及其组合
							</li>
							<li>查看参数和渲染状态</li>
							<li>
								为整个着色器集合{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ShaderExtract.html">
									重建 VFX 源代码
								</a>
							</li>
							<li>将 Vulkan SPIR-V 反编译为 HLSL 或 GLSL</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>节点图查看器</h3>
						<ul>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.AnimGraph.html">
									动画图
								</a>
								，状态机可展开
							</li>
							<li>从编译后的字节码重建 Pulse 图</li>
							<li>地图实体输入/输出关系图，与 3D 视图联动</li>
							<li>搜索、自动布局，并可导出为图像</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>音频</h3>
						<ul>
							<li>音频播放器，带波形显示、拖动定位和循环播放</li>
							<li>
								播放{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Sound.html">
									Source 2 声音
								</a>
								、WAV 和 MP3
							</li>
							<li>在地图和模型查看器中播放声音事件</li>
							<li>地图中的 3D 空间音效和环境音景</li>
						</ul>
					</div>
					<div className="feature-card">
						<h3>Source 2 资源文件</h3>
						<ul>
							<li>
								打开 vtex_c、vmdl_c 及所有{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.Resource.html">
									Source 2 文件类型
								</a>
							</li>
							<li>
								将{' '}
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.BinaryKV3.html">
									KeyValues3
								</a>
								、KeyValues1 和 DMX 显示为易读文本
							</li>
							<li>
								<a href="/ValveResourceFormat/api/ValveResourceFormat.NavMesh.NavMeshFile.html">
									导航网格
								</a>
								、
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.WorldNode.html">
									世界节点
								</a>
								和
								<a href="/ValveResourceFormat/api/ValveResourceFormat.ClosedCaptions.html">
									字幕
								</a>
							</li>
							<li>资源浏览器列出已安装的 Steam 游戏</li>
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
