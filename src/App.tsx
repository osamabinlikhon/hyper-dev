import React from 'react'
import { Layout, Typography, Space, Avatar, Button } from 'antd'
import {
  RobotOutlined,
  SettingOutlined,
  InfoCircleOutlined
} from '@ant-design/icons'
import { XProvider } from '@ant-design/x'
import XSDKChat from './components/XSDKChat'

const { Header, Content } = Layout
const { Title, Text } = Typography

const App: React.FC = () => {
  return (
    <XProvider>
      <Layout style={{ minHeight: '100vh' }}>
        <Header style={{
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Space>
            <Avatar
              size={40}
              icon={<RobotOutlined />}
              style={{ backgroundColor: '#1890ff' }}
            />
            <div>
              <Title level={4} style={{ margin: 0, color: '#262626' }}>
                Hyper Agent
              </Title>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                AI-Powered Task Assistant with OpenAI Integration
              </Text>
            </div>
          </Space>
          <Space>
            <Button
              type="text"
              icon={<InfoCircleOutlined />}
              size="large"
              onClick={() => window.open('/SECURITY.md', '_blank')}
              title="View Security & Setup Guide"
            />
            <Button
              type="text"
              icon={<SettingOutlined />}
              size="large"
              title="Settings"
            />
          </Space>
        </Header>

        <Content style={{ padding: '24px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          <div style={{
            height: 'calc(100vh - 140px)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Integration Status */}
            <div style={{
              marginBottom: '16px',
              padding: '12px 16px',
              backgroundColor: '#f6ffed',
              border: '1px solid #b7eb8f',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <InfoCircleOutlined style={{ color: '#52c41a' }} />
              <Text style={{ color: '#389e0d', fontSize: '14px' }}>
                <strong>OpenAI Integration Active:</strong> Real-time streaming responses with markdown support
              </Text>
            </div>

            {/* Chat Interface */}
            <div style={{ flex: 1 }}>
              <XSDKChat />
            </div>
          </div>
        </Content>
      </Layout>
    </XProvider>
  )
}

export default App