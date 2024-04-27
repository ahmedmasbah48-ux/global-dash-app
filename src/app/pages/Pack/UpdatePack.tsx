import {useCallback, useEffect, useState} from 'react'
import {useFormik} from 'formik'
import {apiUrl, processAndAppendImage} from '../../helpers/Helpers'
import {useParams} from 'react-router-dom'
import {packSchema} from '../../helpers/validation/YupSchema'
import {initPack} from '../../helpers/validation/FormikHelper'
import {
  updateNotify,
  frCustomeErrorNotify,
  errorNotify,
  slugGenerator,
  formatDate,
} from '@mbs-dev/react-helpers'
import useApiRequest from '@mbs-dev/api-request'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'

const UpdatePack = () => {
  const [isloading, setIsLoading] = useState(false)
  const {apiRequest} = useApiRequest()
  const {id} = useParams()
  const [selectedProducts, setSelectedProducts] = useState<any[]>([])
  const [isChange, setIsChange] = useState(false)
  const [newImage, setNewImage] = useState<File | null | any>(null)

  const formik = useFormik({
    initialValues: initPack,
    validationSchema: packSchema(true),
    onSubmit: async (values) => {
      const formData = new FormData()
      setIsLoading(true)

      if (isChange && selectedProducts.length === 0) {
        errorNotify('Ajouter des produis!')
        setIsLoading(false)
        return
      }

      formData.append('title', values.title)

      try {
        const slug = slugGenerator(values.title)

        const response = await apiRequest({
          route: `${apiUrl}/check-pack-by-sid/${id}/${slug}`,
          method: 'GET',
        })

        if (response.status === 200) {
          if (response.data.message === 'Found') {
            errorNotify('Pack déjâ exist')
            setIsLoading(false)
          } else {
            formData.append('slug', slug)

            if (newImage) {
              const imagefileFieldName = 'imageFile'
              await processAndAppendImage(newImage as File, formData, imagefileFieldName)
            }

            const response = await apiRequest({
              route: `${apiUrl}/update-pack/${id}`,
              method: 'POST',
              data: formData,
            })

            if (response.status === 200) {
              setIsLoading(false)
              updateNotify('Pack')
              fetchPackData()
            }
          }
        } else {
          frCustomeErrorNotify()
          setIsLoading(false)
        }
      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  const {touched, errors, values, handleChange, handleBlur, handleSubmit, setValues} = formik

  const fetchPackData = useCallback(async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/packs/${id}.json`,
        method: 'GET',
      })

      setValues({
        title: response.data.title,

        image: response.data.image,
      })
    } catch {
      frCustomeErrorNotify()
    }
  }, [id, setValues])

  useEffect(() => {
    fetchPackData()
  }, [])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewImage(e.target.files[0])
    }
  }

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='pack' label='Modifier pack' />

      <div id='pack' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                  Titre de Pack
                </label>
                <input
                  type='text'
                  name='title'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Title'
                  onBlur={handleBlur}
                  onChange={handleChange}
                  value={values.title}
                />
                {touched.title && errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.title}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                  Nouveau Image
                </label>
                <input
                  type='file'
                  name='image'
                  accept='.png, .jpg, .jpeg, .webp'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={handleImageChange}
                />

                {newImage ? (
                  <div className='d-flex align-items-center'>
                    <div className='symbol symbol-70px'>
                      <img
                        src={URL.createObjectURL(newImage)}
                        alt=''
                        className='w-100 shadow mt-2'
                      />
                    </div>
                  </div>
                ) : (
                  ''
                )}
              </div>
            </div>
          </div>

          <div className='card-footer d-flex justify-content-end py-6 px-9'>
            <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
          </div>
        </form>
      </div>
    </div>
  )
}

export default UpdatePack
